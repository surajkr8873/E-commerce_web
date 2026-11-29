import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { prisma } from '@/lib/prisma';
import { hashPassword } from '@/lib/auth-utils';
import { addToCart, applyCoupon, calculateTotals, getOrCreateCart } from '@/lib/services/cart';
import { queryProducts } from '@/lib/services/catalog';
import { createOrder, getUserOrders, markOrderPaid, requestCancellation } from '@/lib/services/orders';

const suffix = randomUUID().slice(0, 8).toUpperCase();
const couponCode = `TEST${suffix}`;
const email = `test-${suffix.toLowerCase()}@example.com`;

let userId: string;
let cartId: string;
let productId: string;
let originalStock: number;
let orderId: string;

beforeAll(async () => {
  const category = await prisma.category.findFirst({ where: { isActive: true } });
  const brand = await prisma.brand.findFirst({ where: { isActive: true } });
  const product = await prisma.product.findFirst({ where: { isActive: true, stock: { gte: 10 } } });
  if (!category || !brand || !product) {
    throw new Error('Run `npm run db:seed` before the database test suite.');
  }
  productId = product.id;
  originalStock = product.stock;

  const user = await prisma.user.create({
    data: {
      name: 'Test Customer',
      email,
      phone: '9876543210',
      passwordHash: await hashPassword('StrongPass1'),
      role: 'CUSTOMER',
    },
  });
  userId = user.id;
  const cart = await getOrCreateCart({ userId });
  cartId = cart.id;
  await prisma.coupon.create({
    data: {
      code: couponCode,
      description: 'Automated test coupon',
      type: 'PERCENT',
      value: 10,
      maxDiscount: 5000,
      isActive: true,
    },
  });
});

afterAll(async () => {
  if (orderId) await prisma.order.deleteMany({ where: { id: orderId } });
  if (cartId) await prisma.cart.deleteMany({ where: { id: cartId } });
  if (couponCode) await prisma.coupon.deleteMany({ where: { code: couponCode } });
  if (userId) await prisma.user.deleteMany({ where: { id: userId } });
  if (productId) {
    await prisma.product.update({ where: { id: productId }, data: { stock: originalStock } });
    await prisma.inventory.upsert({
      where: { productId },
      create: { productId, quantity: originalStock },
      update: { quantity: originalStock },
    });
  }
  await prisma.$disconnect();
});

describe('catalog search and filters', () => {
  it('returns DB-backed results with facets and pagination', async () => {
    const all = await queryProducts({ limit: 4, page: 1, sort: 'newest' });
    expect(all.items.length).toBeGreaterThan(0);
    expect(all.total).toBeGreaterThan(0);
    expect(all.facets.brands.length).toBeGreaterThan(0);
    expect(all.totalPages).toBeGreaterThanOrEqual(1);
  });

  it('filters by query, brand and price server-side', async () => {
    const product = await prisma.product.findUniqueOrThrow({ where: { id: productId }, include: { brand: true } });
    const byName = await queryProducts({ q: product.name, limit: 10 });
    expect(byName.items.some((item) => item.id === product.id)).toBe(true);
    const byBrand = await queryProducts({ brand: product.brand.slug, limit: 5 });
    expect(byBrand.items.every((item) => item.brand.slug === product.brand.slug)).toBe(true);
    const byPrice = await queryProducts({ maxPrice: 1, limit: 5 });
    expect(byPrice.items).toHaveLength(0);
  });
});

describe('cart, coupon and order lifecycle', () => {
  it('adds items, computes authoritative totals and applies a valid coupon', async () => {
    await addToCart(cartId, productId, 2);
    const before = await calculateTotals(cartId);
    expect(before.itemCount).toBe(2);
    expect(before.total).toBeGreaterThan(0);

    const after = await applyCoupon(cartId, couponCode);
    expect(after.discount).toBeGreaterThan(0);
    expect(after.total).toBeLessThan(before.total);
  });

  it('creates an order with server-computed totals and decrements stock atomically', async () => {
    const totals = await calculateTotals(cartId);
    const order = await createOrder({
      userId,
      cartId,
      address: {
        fullName: 'Test Customer',
        phone: '9876543210',
        line1: '12 Test Street',
        city: 'New Delhi',
        state: 'Delhi',
        postalCode: '110001',
        country: 'India',
      },
      paymentProvider: 'COD',
    });
    orderId = order.id;
    expect(order.total).toBe(totals.total);
    expect(order.providerOrderId).toBeUndefined();

    const stored = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
    expect(Number(stored.total)).toBe(totals.total);
    expect(stored.paymentStatus).toBe('COD_PENDING');

    const updatedProduct = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
    expect(updatedProduct.stock).toBe(originalStock - 2);

    const orders = await getUserOrders(userId);
    expect(orders.some((item) => item.id === orderId)).toBe(true);

    const afterClearing = await calculateTotals(cartId);
    expect(afterClearing.itemCount).toBe(0);
  });

  it('marks payments paid idempotently and supports cancellation requests', async () => {
    await markOrderPaid(orderId, `test-payment-${suffix}`, 'test-signature', { source: 'test' });
    await markOrderPaid(orderId, `test-payment-${suffix}`, 'test-signature', { source: 'test' });
    const paid = await prisma.order.findUniqueOrThrow({ where: { id: orderId }, include: { logs: true } });
    expect(paid.paymentStatus).toBe('PAID');
    expect(paid.status).toBe('CONFIRMED');
    expect(paid.logs.filter((log) => log.note === 'Payment verified')).toHaveLength(1);

    await requestCancellation(orderId, userId, 'Automated test cancellation');
    const cancelled = await prisma.order.findUniqueOrThrow({ where: { id: orderId } });
    expect(cancelled.status).toBe('CANCELLED');

    const restoredProduct = await prisma.product.findUniqueOrThrow({ where: { id: productId } });
    expect(restoredProduct.stock).toBe(originalStock);
    const inventory = await prisma.inventory.findUniqueOrThrow({ where: { productId } });
    expect(inventory.quantity).toBe(originalStock);
  });
});

import { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { DEFAULT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD, TAX_RATE } from '../constants';
import { toCard } from './catalog';
import type { CartLine, CartTotals } from '@/types';

type Db = Prisma.TransactionClient | typeof prisma;

const cartInclude = Prisma.validator<Prisma.CartInclude>()({
  items: {
    include: {
      product: {
        include: {
          category: true,
          brand: true,
          images: { orderBy: { sortOrder: 'asc' } },
          variants: true,
        },
      },
    },
    orderBy: { createdAt: 'asc' },
  },
});

type CartWithItems = Prisma.CartGetPayload<{ include: typeof cartInclude }>;

export async function getCart(cartId: string, db: Db = prisma): Promise<CartWithItems | null> {
  return db.cart.findUnique({ where: { id: cartId }, include: cartInclude });
}

export async function getOrCreateCart(where: { userId?: string; sessionId?: string }) {
  if (where.userId) {
    return prisma.cart.upsert({
      where: { userId: where.userId },
      create: { userId: where.userId },
      update: {},
    });
  }
  if (where.sessionId) {
    return prisma.cart.upsert({
      where: { sessionId: where.sessionId },
      create: { sessionId: where.sessionId },
      update: {},
    });
  }
  throw new Error('A cart needs a user or session id');
}

export async function mergeGuestCart(guestSessionId: string, userId: string) {
  const guest = await prisma.cart.findUnique({ where: { sessionId: guestSessionId }, include: { items: true } });
  if (!guest || !guest.items.length) return;
  const userCart = await getOrCreateCart({ userId });
  await prisma.$transaction(async (tx) => {
    for (const item of guest.items) {
      const existing = await tx.cartItem.findFirst({
        where: { cartId: userCart.id, productId: item.productId, variantId: item.variantId },
      });
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      const maxStock = product?.stock ?? 0;
      if (existing) {
        await tx.cartItem.update({ where: { id: existing.id }, data: { quantity: Math.min(maxStock, existing.quantity + item.quantity) } });
      } else if (maxStock > 0) {
        await tx.cartItem.create({
          data: { cartId: userCart.id, productId: item.productId, variantId: item.variantId, quantity: Math.min(maxStock, item.quantity) },
        });
      }
    }
    if (guest.couponCode && !userCart.couponCode) {
      await tx.cart.update({ where: { id: userCart.id }, data: { couponCode: guest.couponCode } });
    }
    await tx.cart.delete({ where: { id: guest.id } });
  });
}

async function availableStock(productId: string, variantId?: string | null) {
  if (variantId) {
    const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant || variant.productId !== productId) throw new Error('Invalid variant');
    return variant.stock;
  }
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) throw new Error('Product not available');
  return product.stock;
}

export async function addToCart(cartId: string, productId: string, quantity = 1, variantId?: string | null) {
  const stock = await availableStock(productId, variantId);
  if (stock < 1) throw new Error('This product is out of stock');
  const existing = await prisma.cartItem.findFirst({ where: { cartId, productId, variantId: variantId ?? null } });
  const nextQuantity = Math.min(stock, (existing?.quantity ?? 0) + quantity);
  if (nextQuantity < 1) throw new Error('This product is out of stock');
  const item = existing
    ? await prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: nextQuantity } })
    : await prisma.cartItem.create({ data: { cartId, productId, variantId: variantId ?? null, quantity: nextQuantity } });
  await prisma.cart.update({ where: { id: cartId }, data: { updatedAt: new Date() } });
  return item;
}

export async function updateCartItem(cartId: string, productId: string, quantity: number, variantId?: string | null) {
  const item = await prisma.cartItem.findFirst({ where: { cartId, productId, variantId: variantId ?? null } });
  if (!item) throw new Error('Item not found in cart');
  if (quantity < 1) return removeCartItem(cartId, productId, variantId);
  const stock = await availableStock(productId, variantId);
  const next = Math.min(quantity, stock);
  if (next < 1) throw new Error('This product is out of stock');
  return prisma.cartItem.update({ where: { id: item.id }, data: { quantity: next } });
}

export async function removeCartItem(cartId: string, productId: string, variantId?: string | null) {
  await prisma.cartItem.deleteMany({ where: { cartId, productId, variantId: variantId ?? null } });
}

export async function clearCart(cartId: string) {
  await prisma.cartItem.deleteMany({ where: { cartId } });
  await prisma.cart.update({ where: { id: cartId }, data: { couponCode: null } });
}

async function shippingSettings(db: Db = prisma) {
  const [shipping, tax] = await Promise.all([
    db.setting.findUnique({ where: { key: 'shipping' } }),
    db.setting.findUnique({ where: { key: 'tax' } }),
  ]);
  const s = (shipping?.value ?? {}) as Record<string, unknown>;
  const t = (tax?.value ?? {}) as Record<string, unknown>;
  return {
    freeThreshold: Number(s.freeThreshold ?? FREE_SHIPPING_THRESHOLD),
    fee: Number(s.fee ?? DEFAULT_SHIPPING_FEE),
    codEnabled: s.codEnabled !== false,
    taxRate: Number(t.rate ?? TAX_RATE),
    taxEnabled: t.enabled !== false,
  };
}

export async function calculateTotals(cartId: string, couponOverride?: string | null, db: Db = prisma): Promise<CartTotals> {
  const cart = await getCart(cartId, db);
  if (!cart) throw new Error('Cart not found');
  const settings = await shippingSettings(db);
  const lines: CartLine[] = cart.items.map((item) => {
    const unitPrice = item.product.discountPrice && Number(item.product.discountPrice) < Number(item.product.price)
      ? Number(item.product.discountPrice)
      : Number(item.product.price);
    return {
      id: item.id,
      quantity: item.quantity,
      variant: item.product.variants.find((v) => v.id === item.variantId)?.value ?? null,
      product: toCard(item.product as Parameters<typeof toCard>[0]),
      unitPrice,
      lineTotal: unitPrice * item.quantity,
    };
  });
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const code = couponOverride ?? cart.couponCode ?? null;
  let discount = 0;
  let couponMessage: string | undefined;
  if (code) {
    const coupon = await db.coupon.findUnique({ where: { code: code.toUpperCase() } });
    if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date()) || coupon.startsAt > new Date()) {
      couponMessage = 'This coupon is no longer valid';
    } else if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      couponMessage = 'This coupon has reached its limit';
    } else if (subtotal < Number(coupon.minOrderAmount)) {
      couponMessage = `Add ${(Number(coupon.minOrderAmount) - subtotal).toFixed(0)} more to use this coupon`;
    } else {
      discount = coupon.type === 'PERCENT'
        ? Math.min((subtotal * Number(coupon.value)) / 100, Number(coupon.maxDiscount ?? Infinity))
        : Math.min(Number(coupon.value), subtotal);
    }
  }
  const taxable = Math.max(0, subtotal - discount);
  const shipping = subtotal === 0 || taxable >= settings.freeThreshold ? 0 : settings.fee;
  const tax = settings.taxEnabled ? Math.round(taxable * settings.taxRate * 100) / 100 : 0;
  return {
    lines,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    discount: Math.round(discount * 100) / 100,
    shipping,
    tax,
    total: Math.round((taxable + shipping + tax) * 100) / 100,
    couponCode: code,
    couponMessage,
  };
}

export async function applyCoupon(cartId: string, code: string) {
  const totals = await calculateTotals(cartId, code.toUpperCase());
  if (totals.couponMessage || !totals.couponCode || totals.discount <= 0) {
    throw new Error(totals.couponMessage ?? 'Coupon could not be applied');
  }
  await prisma.cart.update({ where: { id: cartId }, data: { couponCode: code.toUpperCase() } });
  return totals;
}

export async function removeCoupon(cartId: string) {
  await prisma.cart.update({ where: { id: cartId }, data: { couponCode: null } });
}

export { shippingSettings };

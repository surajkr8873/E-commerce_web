import { Prisma, type PaymentProvider, type PaymentStatus, type OrderStatus } from '@prisma/client';
import { prisma } from '../prisma';
import { generateOrderNumber } from '../utils';
import { calculateTotals, clearCart, getCart } from './cart';
import type { CartTotals } from '@/types';

export type NewOrderInput = {
  userId: string;
  cartId: string;
  address: {
    fullName: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  paymentProvider: PaymentProvider;
  providerOrderId?: string;
  providerSessionId?: string;
};

export type CreatedOrder = {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  total: number;
  totals: CartTotals;
  providerOrderId?: string;
  providerSessionId?: string;
};

/**
 * Creates an order atomically. Prices are always recomputed from the database —
 * browser-submitted amounts are never accepted.
 */
export async function createOrder(input: NewOrderInput): Promise<CreatedOrder> {
  const totals = await calculateTotals(input.cartId);
  if (!totals.lines.length) throw new Error('Your cart is empty');
  for (const line of totals.lines) {
    if (line.quantity > line.product.stock) throw new Error(`${line.product.name} no longer has enough stock`);
  }

  const order = await prisma.$transaction(async (tx) => {
    // Re-check inside the transaction so concurrent purchases cannot oversell.
    const cart = await tx.cart.findUnique({ where: { id: input.cartId } });
    if (!cart) throw new Error('Cart not found');
    const items = await tx.cartItem.findMany({
      where: { cartId: input.cartId },
      include: { product: { include: { images: { orderBy: { sortOrder: 'asc' } }, category: true, brand: true, variants: true } } },
    });
    if (!items.length) throw new Error('Your cart is empty');

    const authoritative: CartTotals = await calculateTotals(input.cartId, undefined, tx);
    for (const item of items) {
      const available = item.product.variants.find((v) => v.id === item.variantId)?.stock ?? item.product.stock;
      if (available < item.quantity) throw new Error(`${item.product.name} is out of stock`);
    }

    const orderNumber = generateOrderNumber();
    const created = await tx.order.create({
      data: {
        orderNumber,
        userId: input.userId,
        status: 'PENDING',
        paymentStatus: input.paymentProvider === 'COD' ? 'COD_PENDING' : 'PENDING',
        paymentProvider: input.paymentProvider,
        subtotal: authoritative.subtotal,
        discount: authoritative.discount,
        shipping: authoritative.shipping,
        tax: authoritative.tax,
        total: authoritative.total,
        couponCode: authoritative.couponCode,
        shipName: input.address.fullName,
        shipPhone: input.address.phone,
        shipLine1: input.address.line1,
        shipLine2: input.address.line2 || null,
        shipCity: input.address.city,
        shipState: input.address.state,
        shipPostalCode: input.address.postalCode,
        shipCountry: input.address.country,
        estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        items: {
          create: items.map((item) => {
            const price = Number(item.product.discountPrice ?? item.product.price);
            return {
              productId: item.productId,
              name: item.product.name,
              sku: item.product.sku,
              image: item.product.images[0]?.url ?? null,
              variant: item.product.variants.find((v) => v.id === item.variantId)?.value ?? null,
              price,
              quantity: item.quantity,
            };
          }),
        },
        payment: {
          create: {
            provider: input.paymentProvider,
            status: input.paymentProvider === 'COD' ? 'COD_PENDING' : 'PENDING',
            amount: authoritative.total,
            providerOrderId: input.providerOrderId,
            providerPaymentId: input.providerSessionId,
          },
        },
        logs: { create: { status: 'PENDING', note: 'Order placed' } },
      },
    });

    for (const item of items) {
      // Variant stock is a subset of product stock; decrement both consistently.
      await tx.product.update({ where: { id: item.productId }, data: { stock: { decrement: item.quantity } } });
      await tx.inventory.upsert({
        where: { productId: item.productId },
        create: { productId: item.productId, quantity: Math.max(0, -item.quantity) },
        update: { quantity: { decrement: item.quantity } },
      });
      if (item.variantId) {
        await tx.productVariant.update({ where: { id: item.variantId }, data: { stock: { decrement: item.quantity } } });
      }
    }
    if (authoritative.discount > 0 && authoritative.couponCode) {
      await tx.coupon.update({ where: { code: authoritative.couponCode }, data: { usedCount: { increment: 1 } } });
    }
    await tx.cartItem.deleteMany({ where: { cartId: input.cartId } });
    await tx.cart.update({ where: { id: input.cartId }, data: { couponCode: null } });
    return created;
  });

  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    paymentStatus: order.paymentStatus,
    total: Number(order.total),
    totals,
    providerOrderId: input.providerOrderId,
    providerSessionId: input.providerSessionId,
  };
}

export async function markOrderPaid(orderId: string, paymentId: string, signature?: string, raw?: Prisma.InputJsonValue) {
  return prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { payment: true } });
    if (!order) throw new Error('Order not found');
    if (order.paymentStatus === 'PAID') return order; // idempotent webhook/callback
    await tx.payment.update({
      where: { orderId },
      data: { status: 'PAID', providerPaymentId: paymentId, signature, raw, paidAt: new Date() },
    });
    const status = order.status === 'PENDING' ? 'CONFIRMED' : order.status;
    const updated = await tx.order.update({
      where: { id: orderId },
      data: { paymentStatus: 'PAID', status },
    });
    await tx.orderStatusLog.create({ data: { orderId, status, note: 'Payment verified' } });
    return updated;
  });
}

export async function updateOrderStatus(orderId: string, status: OrderStatus, note?: string, adminId?: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!existing) throw new Error('Order not found');

    const cancellable = ['CANCELLED', 'RETURNED'];
    const restoringStock = cancellable.includes(status) && !cancellable.includes(existing.status);

    const order = await tx.order.update({ where: { id: orderId }, data: { status } });

    if (restoringStock) {
      for (const item of existing.items) {
        if (!item.productId) continue;
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
        await tx.inventory.upsert({
          where: { productId: item.productId },
          create: { productId: item.productId, quantity: item.quantity },
          update: { quantity: { increment: item.quantity } },
        });
      }
    }

    await tx.orderStatusLog.create({ data: { orderId, status, note: note ?? null } });
    if (adminId) {
      await tx.adminActivityLog.create({
        data: { adminId, action: 'ORDER_STATUS', entity: 'Order', entityId: orderId, details: { status, note } },
      });
    }
    return order;
  });
}

export async function requestCancellation(orderId: string, userId: string, reason: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw new Error('Order not found');
  if (!['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status)) {
    throw new Error('This order can no longer be cancelled');
  }
  return updateOrderStatus(orderId, 'CANCELLED', reason);
}

export async function requestReturn(orderId: string, userId: string, reason: string) {
  const order = await prisma.order.findFirst({ where: { id: orderId, userId } });
  if (!order) throw new Error('Order not found');
  if (order.status !== 'DELIVERED') throw new Error('Returns can only be requested for delivered orders');
  return updateOrderStatus(orderId, 'RETURN_REQUESTED', reason);
}

export async function getUserOrders(userId: string) {
  return prisma.order.findMany({
    where: { userId },
    include: { items: true, payment: true },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getOrderForUser(orderId: string, userId: string) {
  return prisma.order.findFirst({ where: { id: orderId, userId }, include: { items: true, payment: true, logs: { orderBy: { createdAt: 'asc' } } } });
}

export async function getInvoiceData(orderId: string, userId: string) {
  return getOrderForUser(orderId, userId);
}

export async function cartSnapshot(cartId: string) {
  const cart = await getCart(cartId);
  return cart?.items.length ?? 0;
}

import { createHmac, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import Stripe from 'stripe';

const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
const razorpaySecret = process.env.RAZORPAY_KEY_SECRET;
const razorpayWebhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
const stripeSecret = process.env.STRIPE_SECRET_KEY;
const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const paymentConfig = {
  razorpay: Boolean(razorpayKeyId && razorpaySecret),
  stripe: Boolean(stripeSecret),
  stripePublishable: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '',
};

function razorpay() {
  if (!razorpayKeyId || !razorpaySecret) throw new Error('Razorpay is not configured');
  return new Razorpay({ key_id: razorpayKeyId, key_secret: razorpaySecret });
}

export async function createRazorpayOrder(amount: number, receipt: string) {
  const order = await razorpay().orders.create({
    amount: Math.round(amount * 100),
    currency: 'INR',
    receipt: receipt.slice(0, 40),
    notes: { source: 'VELMAX' },
  });
  return order.id as string;
}

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string) {
  if (!razorpaySecret || !signature) return false;
  const expected = createHmac('sha256', razorpaySecret).update(`${orderId}|${paymentId}`).digest('hex');
  return safeEqual(expected, signature);
}

export function verifyRazorpayWebhook(rawBody: string, signature: string) {
  if (!razorpayWebhookSecret || !signature) return false;
  const expected = createHmac('sha256', razorpayWebhookSecret).update(rawBody).digest('hex');
  return safeEqual(expected, signature);
}

/** Verify with Razorpay itself that the payment exists, is captured and matches the amount. */
export async function fetchRazorpayPayment(paymentId: string) {
  if (!paymentConfig.razorpay) return null;
  try {
    return (await razorpay().payments.fetch(paymentId)) as {
      id: string;
      order_id: string;
      amount: number;
      currency: string;
      status: string;
    };
  } catch (error) {
    console.error('[velmax:razorpay] fetch failed', error);
    return null;
  }
}

export function stripe() {
  if (!stripeSecret) throw new Error('Stripe is not configured');
  return new Stripe(stripeSecret);
}

export async function createStripeCheckoutSession(amount: number, orderNumber: string, successUrl: string, cancelUrl: string, email: string) {
  const session = await stripe().checkout.sessions.create({
    mode: 'payment',
    customer_email: email,
    client_reference_id: orderNumber,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: 'inr',
          unit_amount: Math.round(amount * 100),
          product_data: { name: `VELMAX order ${orderNumber}` },
        },
      },
    ],
    success_url: successUrl,
    cancel_url: cancelUrl,
  });
  return session;
}

export function verifyStripeWebhook(rawBody: Buffer, signature: string) {
  if (!stripeWebhookSecret || !signature) return null;
  try {
    return stripe().webhooks.constructEvent(rawBody, signature, stripeWebhookSecret);
  } catch {
    return null;
  }
}

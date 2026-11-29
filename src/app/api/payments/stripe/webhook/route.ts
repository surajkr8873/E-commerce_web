export const dynamic = 'force-dynamic';

import type Stripe from 'stripe';
import { prisma } from '@/lib/prisma';
import { apiOk } from '@/lib/api';
import { markOrderPaid } from '@/lib/services/orders';
import { verifyStripeWebhook } from '@/lib/services/payments';

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature') ?? '';
  const raw = Buffer.from(await request.arrayBuffer());
  const event = verifyStripeWebhook(raw, signature);
  if (!event) return apiOk({ received: false, error: 'Invalid signature' }, 401);

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      if (session.payment_status === 'paid' && session.id) {
        const payment = await prisma.payment.findUnique({ where: { providerPaymentId: session.id } });
        if (payment && Math.round(Number(payment.amount) * 100) === (session.amount_total ?? -1)) {
          await markOrderPaid(payment.orderId, session.id, undefined, { session: session.id });
        }
      }
    }
    return apiOk({ received: true });
  } catch (error) {
    console.error('[stripe webhook]', error);
    return apiOk({ received: false }, 500);
  }
}

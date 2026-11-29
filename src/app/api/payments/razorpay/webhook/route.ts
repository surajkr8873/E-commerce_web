export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiOk } from '@/lib/api';
import { markOrderPaid } from '@/lib/services/orders';
import { verifyRazorpayWebhook } from '@/lib/services/payments';

/** Razorpay webhook — raw body is required for HMAC verification. */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get('x-razorpay-signature') ?? '';
  if (!verifyRazorpayWebhook(raw, signature)) return apiOk({ received: false, error: 'Invalid signature' }, 401);

  try {
    const event = JSON.parse(raw) as {
      event?: string;
      payload?: { payment?: { entity?: { id?: string; order_id?: string; amount?: number; status?: string } } };
    };
    if (event?.event === 'payment.captured' || event?.event === 'order.paid') {
      const entity = event.payload?.payment?.entity;
      if (entity?.id && entity.order_id && entity.status === 'captured') {
        const payment = await prisma.payment.findUnique({ where: { providerOrderId: entity.order_id } });
        if (payment && Math.round(Number(payment.amount) * 100) === entity.amount) {
          await markOrderPaid(payment.orderId, entity.id, undefined, entity);
        }
      }
    }
    return apiOk({ received: true });
  } catch (error) {
    console.error('[razorpay webhook]', error);
    return apiOk({ received: false }, 500);
  }
}

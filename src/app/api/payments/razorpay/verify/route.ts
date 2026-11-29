export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { markOrderPaid } from '@/lib/services/orders';
import { fetchRazorpayPayment, verifyRazorpaySignature } from '@/lib/services/payments';
import { z } from 'zod';

const schema = z.object({
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);

    const { razorpayOrderId, razorpayPaymentId, razorpaySignature } = parsed.data;
    if (!verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature)) {
      return apiError('Payment signature verification failed', 400);
    }
    const payment = await prisma.payment.findUnique({
      where: { providerOrderId: razorpayOrderId },
      include: { order: true },
    });
    if (!payment || payment.order.userId !== user.id || payment.provider !== 'RAZORPAY') {
      return apiError('Payment record not found', 404);
    }
    if (payment.status === 'PAID') return apiOk({ success: true, orderId: payment.orderId, alreadyPaid: true });

    const remote = await fetchRazorpayPayment(razorpayPaymentId);
    if (!remote || remote.status !== 'captured' || remote.order_id !== razorpayOrderId) {
      return apiError('Payment could not be verified with Razorpay', 502);
    }
    if (remote.amount !== Math.round(Number(payment.amount) * 100)) {
      return apiError('Payment amount does not match the order', 400);
    }
    await markOrderPaid(payment.orderId, razorpayPaymentId, razorpaySignature, remote as object);
    return apiOk({ success: true, orderId: payment.orderId, orderNumber: payment.order.orderNumber });
  } catch (error) {
    return handleApiError(error);
  }
}

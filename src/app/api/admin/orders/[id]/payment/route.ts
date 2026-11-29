export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { z } from 'zod';

const schema = z.object({ status: z.enum(['PAID', 'REFUNDED', 'FAILED', 'COD_PENDING']) });

/** Manual reconciliation for cash-on-delivery collections and refunds. */
export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const { order } = await prisma.$transaction(async (tx) => {
      const existing = await tx.payment.findUnique({ where: { orderId: params.id } });
      if (!existing) throw new Error('Payment record not found');
      await tx.payment.update({
        where: { orderId: params.id },
        data: { status: parsed.data.status, paidAt: parsed.data.status === 'PAID' ? new Date() : null },
      });
      const order = await tx.order.update({
        where: { id: params.id },
        data: {
          paymentStatus: parsed.data.status,
          status: parsed.data.status === 'PAID' && existing.status === 'COD_PENDING' ? 'CONFIRMED' : undefined,
        },
      });
      await tx.adminActivityLog.create({ data: { adminId: admin.id, action: 'PAYMENT_UPDATE', entity: 'Order', entityId: params.id, details: { status: parsed.data.status } } });
      return { order };
    });
    return apiOk({ order });
  } catch (error) {
    return handleApiError(error);
  }
}

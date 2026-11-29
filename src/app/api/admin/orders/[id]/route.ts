export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { getOrderForUser, updateOrderStatus } from '@/lib/services/orders';
import { orderStatusSchema } from '@/lib/validation';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const order = await prisma.order.findUnique({ where: { id: params.id }, include: { items: true, payment: true, logs: { orderBy: { createdAt: 'asc' } }, user: { select: { name: true, email: true, phone: true } } } });
    if (!order) return apiError('Order not found', 404);
    return apiOk({ order });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = orderStatusSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const order = await updateOrderStatus(params.id, parsed.data.status, parsed.data.note, admin.id);
    return apiOk({ order });
  } catch (error) {
    return handleApiError(error);
  }
}

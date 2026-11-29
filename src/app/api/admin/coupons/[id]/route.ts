export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { couponSchema } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = couponSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const input = parsed.data;
    const coupon = await prisma.coupon.update({
      where: { id: params.id },
      data: {
        ...input,
        description: input.description || null,
        maxDiscount: input.maxDiscount ?? null,
        usageLimit: input.usageLimit ?? null,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      },
    });
    return apiOk({ coupon });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    await prisma.coupon.delete({ where: { id: params.id } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

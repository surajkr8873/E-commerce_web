export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { couponSchema } from '@/lib/validation';

export async function GET() {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    return apiOk({ coupons: await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } }) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = couponSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const input = parsed.data;
    if (input.type === 'PERCENT' && input.value > 100) return apiError('Percentage cannot exceed 100', 422);
    const coupon = await prisma.coupon.create({
      data: {
        ...input,
        description: input.description || null,
        maxDiscount: input.maxDiscount ?? null,
        usageLimit: input.usageLimit ?? null,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
      },
    });
    await prisma.adminActivityLog.create({ data: { adminId: admin.id, action: 'COUPON_CREATE', entity: 'Coupon', entityId: coupon.id, details: { code: coupon.code } } });
    return apiOk({ coupon }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

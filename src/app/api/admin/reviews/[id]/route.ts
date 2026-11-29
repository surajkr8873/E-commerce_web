export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { z } from 'zod';

const schema = z.object({ status: z.enum(['APPROVED', 'REJECTED', 'PENDING']) });

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const review = await prisma.$transaction(async (tx) => {
      const updated = await tx.review.update({ where: { id: params.id }, data: { status: parsed.data.status } });
      const approved = await tx.review.findMany({ where: { productId: updated.productId, status: 'APPROVED' } });
      const count = await tx.review.count({ where: { productId: updated.productId, status: 'APPROVED' } });
      await tx.product.update({
        where: { id: updated.productId },
        data: {
          reviewCount: count,
          rating: count ? approved.reduce((sum, r) => sum + r.rating, 0) / count : 0,
        },
      });
      await tx.adminActivityLog.create({ data: { adminId: admin.id, action: 'REVIEW_MODERATE', entity: 'Review', entityId: params.id, details: { status: parsed.data.status } } });
      return updated;
    });
    return apiOk({ review });
  } catch (error) {
    return handleApiError(error);
  }
}

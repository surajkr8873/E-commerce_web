export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { categorySchema } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = categorySchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const category = await prisma.category.update({ where: { id: params.id }, data: { ...parsed.data, description: parsed.data.description || null, image: parsed.data.image || null } });
    return apiOk({ category });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const count = await prisma.product.count({ where: { categoryId: params.id } });
    if (count) return apiError('Move or delete its products before removing this category', 409);
    await prisma.category.delete({ where: { id: params.id } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

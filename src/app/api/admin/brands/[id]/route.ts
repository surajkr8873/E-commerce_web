export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { brandSchema } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = brandSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const brand = await prisma.brand.update({ where: { id: params.id }, data: { ...parsed.data, logo: parsed.data.logo || null } });
    return apiOk({ brand });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    if (await prisma.product.count({ where: { brandId: params.id } })) return apiError('Move or delete its products first', 409);
    await prisma.brand.delete({ where: { id: params.id } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

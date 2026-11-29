export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { bannerSchema } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = bannerSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const banner = await prisma.banner.update({ where: { id: params.id }, data: { ...parsed.data, subtitle: parsed.data.subtitle || null } });
    return apiOk({ banner });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    await prisma.banner.delete({ where: { id: params.id } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

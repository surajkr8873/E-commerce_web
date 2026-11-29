export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { bannerSchema } from '@/lib/validation';

export async function GET() {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    return apiOk({ banners: await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } }) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = bannerSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const banner = await prisma.banner.create({ data: { ...parsed.data, subtitle: parsed.data.subtitle || null } });
    return apiOk({ banner }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

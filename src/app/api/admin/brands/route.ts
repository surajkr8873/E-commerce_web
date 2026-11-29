export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { brandSchema } from '@/lib/validation';

export async function GET() {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    return apiOk({ brands: await prisma.brand.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } }) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = brandSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const brand = await prisma.brand.create({ data: { ...parsed.data, logo: parsed.data.logo || null } });
    return apiOk({ brand }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

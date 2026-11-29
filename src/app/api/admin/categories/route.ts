export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { categorySchema } from '@/lib/validation';

export async function GET() {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    return apiOk({ categories: await prisma.category.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: true } } } }) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = categorySchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const category = await prisma.category.create({ data: { ...parsed.data, description: parsed.data.description || null, image: parsed.data.image || null } });
    return apiOk({ category }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

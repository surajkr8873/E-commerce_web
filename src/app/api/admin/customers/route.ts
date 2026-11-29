export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const q = new URL(request.url).searchParams.get('q') ?? '';
    const customers = await prisma.user.findMany({
      where: { role: 'CUSTOMER', ...(q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { email: { contains: q, mode: 'insensitive' } }] } : {}) },
      select: { id: true, name: true, email: true, phone: true, isActive: true, emailVerified: true, createdAt: true, _count: { select: { orders: true } } },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return apiOk({ customers });
  } catch (error) {
    return handleApiError(error);
  }
}

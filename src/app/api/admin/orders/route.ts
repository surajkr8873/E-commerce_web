export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const status = new URL(request.url).searchParams.get('status');
    const orders = await prisma.order.findMany({
      where: status && status !== 'ALL' ? { status: status as never } : undefined,
      include: { user: { select: { name: true, email: true } }, items: true, payment: true },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    return apiOk({ orders });
  } catch (error) {
    return handleApiError(error);
  }
}

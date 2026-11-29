export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';

export async function GET() {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const [orders, revenue, customers, products, pending, lowStock, recent, sales] = await Promise.all([
      prisma.order.count(),
      prisma.order.aggregate({ where: { paymentStatus: { in: ['PAID', 'COD_PENDING'] }, status: { not: 'CANCELLED' } }, _sum: { total: true } }),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.product.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.product.count({ where: { stock: { lte: 5 }, isActive: true } }),
      prisma.order.findMany({ take: 6, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true, email: true } } } }),
      prisma.order.groupBy({ by: ['status'], _count: { _all: true }, _sum: { total: true } }),
    ]);
    return apiOk({
      stats: {
        revenue: Number(revenue._sum.total ?? 0),
        orders,
        customers,
        products,
        pending,
        lowStock,
      },
      recent,
      sales: sales.map((row) => ({ status: row.status, count: row._count._all, total: Number(row._sum.total ?? 0) })),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

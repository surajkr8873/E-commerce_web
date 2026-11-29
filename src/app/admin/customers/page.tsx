import { prisma } from '@/lib/prisma';
import { CustomerManager } from '@/components/admin/CustomerManager';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage() {
  const customers = await prisma.user.findMany({
    where: { role: 'CUSTOMER' },
    select: { id: true, name: true, email: true, phone: true, isActive: true, emailVerified: true, createdAt: true, _count: { select: { orders: true } } },
    orderBy: { createdAt: 'desc' },
    take: 300,
  });
  return <CustomerManager customers={customers.map((c) => ({ ...c, emailVerified: c.emailVerified?.toISOString() ?? null, createdAt: c.createdAt.toISOString() }))} />;
}

import Link from 'next/link';
import { AlertTriangle, ArrowRight, Clock, DollarSign, Package, ShoppingBag, Users } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { dateLabel, formatPrice } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const [orders, revenue, customers, products, pending, lowStock, recent, activity] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({ where: { paymentStatus: { in: ['PAID', 'COD_PENDING'] }, status: { not: 'CANCELLED' } }, _sum: { total: true } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.product.count({ where: { stock: { lte: 5 }, isActive: true } }),
    prisma.order.findMany({ take: 6, orderBy: { createdAt: 'desc' }, include: { user: { select: { name: true } } } }),
    prisma.adminActivityLog.findMany({ take: 6, orderBy: { createdAt: 'desc' }, include: { admin: { select: { name: true } } } }),
  ]);
  const stats = [
    { label: 'Revenue', value: formatPrice(Number(revenue._sum.total ?? 0)), icon: DollarSign },
    { label: 'Orders', value: String(orders), icon: ShoppingBag },
    { label: 'Customers', value: String(customers), icon: Users },
    { label: 'Products', value: String(products), icon: Package },
  ];

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="border border-ink-line bg-ink-card p-6">
            <stat.icon className="h-5 w-5 text-gold" strokeWidth={1.4} />
            <p className="mt-6 text-xs uppercase tracking-luxe text-muted">{stat.label}</p>
            <p className="mt-2 font-display text-3xl">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/admin/orders?status=PENDING" className="flex items-center justify-between border border-gold/20 bg-gold/5 p-6 transition-colors hover:border-gold/50">
          <div className="flex items-center gap-4"><Clock className="h-5 w-5 text-gold" /><div><p className="text-sm text-white">{pending} pending orders</p><p className="mt-1 text-xs text-muted">Review and process new orders</p></div></div>
          <ArrowRight className="h-4 w-4 text-gold" />
        </Link>
        <Link href="/admin/products" className="flex items-center justify-between border border-gold/20 bg-gold/5 p-6 transition-colors hover:border-gold/50">
          <div className="flex items-center gap-4"><AlertTriangle className="h-5 w-5 text-gold" /><div><p className="text-sm text-white">{lowStock} low-stock products</p><p className="mt-1 text-xs text-muted">Update inventory before they sell out</p></div></div>
          <ArrowRight className="h-4 w-4 text-gold" />
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="border border-ink-line bg-ink-card">
          <div className="flex items-center justify-between border-b border-ink-line px-6 py-5">
            <h2 className="font-display text-xl">Recent orders</h2>
            <Link href="/admin/orders" className="link-gold">All <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="divide-y divide-ink-line">
            {recent.length ? recent.map((order) => (
              <Link key={order.id} href={`/admin/orders/${order.id}`} className="flex items-center justify-between px-6 py-4 text-xs transition-colors hover:bg-white/[0.02]">
                <div><p className="text-white">{order.orderNumber}</p><p className="mt-1 text-muted">{order.user.name} · {dateLabel(order.createdAt)}</p></div>
                <div className="text-right"><p className="text-gold">{formatPrice(Number(order.total))}</p><p className="mt-1 text-muted">{ORDER_STATUS_LABELS[order.status]}</p></div>
              </Link>
            )) : <p className="px-6 py-8 text-sm text-muted">No orders yet.</p>}
          </div>
        </section>
        <section className="border border-ink-line bg-ink-card">
          <div className="flex items-center justify-between border-b border-ink-line px-6 py-5">
            <h2 className="font-display text-xl">Recent activity</h2>
            <Link href="/admin/logs" className="link-gold">All <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="divide-y divide-ink-line">
            {activity.length ? activity.map((log) => (
              <div key={log.id} className="px-6 py-4">
                <p className="text-xs text-white">{log.action.replaceAll('_', ' ').toLowerCase()} · {log.entity}</p>
                <p className="mt-1 text-[11px] text-muted">{log.admin.name} · {dateLabel(log.createdAt)}</p>
              </div>
            )) : <p className="px-6 py-8 text-sm text-muted">No activity recorded.</p>}
          </div>
        </section>
      </div>
    </div>
  );
}

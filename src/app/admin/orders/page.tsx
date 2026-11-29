import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { dateLabel, formatPrice } from '@/lib/utils';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const statuses = ['ALL', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED'];

export default async function AdminOrdersPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = statuses.includes(searchParams.status ?? '') ? searchParams.status as string : 'ALL';
  const orders = await prisma.order.findMany({
    where: status === 'ALL' ? undefined : { status: status as never },
    include: { user: { select: { name: true, email: true } }, items: true, payment: true },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Fulfilment</p><h2 className="mt-2 font-display text-3xl">Orders</h2></div>
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-ink-line pb-4">
        {statuses.map((item) => (
          <Link key={item} href={item === 'ALL' ? '/admin/orders' : `/admin/orders?status=${item}`} className={cn('shrink-0 border px-3 py-2 text-[10px] uppercase tracking-luxe transition-colors', status === item ? 'border-gold bg-gold text-ink' : 'border-ink-line text-muted hover:border-gold hover:text-white')}>
            {item === 'ALL' ? 'All' : ORDER_STATUS_LABELS[item]}
          </Link>
        ))}
      </div>
      <div className="overflow-x-auto border border-ink-line bg-ink-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ink-line text-[10px] uppercase tracking-luxe text-muted">
            <tr><th className="px-5 py-4">Order</th><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Total</th><th className="px-5 py-4">Payment</th><th className="px-5 py-4">Status</th><th className="px-5 py-4">Date</th></tr>
          </thead>
          <tbody className="divide-y divide-ink-line">
            {orders.map((order) => (
              <tr key={order.id} className="transition-colors hover:bg-white/[0.02]">
                <td className="px-5 py-4"><Link href={`/admin/orders/${order.id}`} className="text-white hover:text-gold">{order.orderNumber}</Link><p className="mt-1 text-xs text-muted">{order.items.length} items</p></td>
                <td className="px-5 py-4"><p className="text-white">{order.user.name}</p><p className="mt-1 text-xs text-muted">{order.user.email}</p></td>
                <td className="px-5 py-4">{formatPrice(Number(order.total))}</td>
                <td className="px-5 py-4"><span className={cn('text-[10px] uppercase tracking-luxe', order.paymentStatus === 'PAID' ? 'text-gold' : 'text-muted')}>{order.paymentStatus.replace('_', ' ')}</span></td>
                <td className="px-5 py-4"><span className="text-[10px] uppercase tracking-luxe text-muted">{ORDER_STATUS_LABELS[order.status]}</span></td>
                <td className="px-5 py-4 text-xs text-muted">{dateLabel(order.createdAt)}</td>
              </tr>
            ))}
            {!orders.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-muted">No orders in this view.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import Link from 'next/link';
import { ArrowRight, Package } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { dateLabel, formatPrice } from '@/lib/utils';
import { EmptyState } from '@/components/ui/EmptyState';

export const dynamic = 'force-dynamic';

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    include: { items: true, payment: true },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Your history</p><h2 className="mt-2 font-display text-3xl">My orders</h2></div>
        <span className="text-xs text-muted">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
      </div>
      <div className="mt-8 space-y-4">
        {orders.length ? orders.map((order) => (
          <Link key={order.id} href={`/account/orders/${order.id}`} className="group block border border-ink-line bg-ink-card p-6 transition-colors hover:border-gold/40">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-luxe text-muted">Order {order.orderNumber} · {dateLabel(order.createdAt)}</p>
                <h3 className="mt-2 font-display text-xl group-hover:text-gold">{order.items[0]?.name}{order.items.length > 1 ? ` + ${order.items.length - 1} more` : ''}</h3>
                <p className="mt-2 text-xs text-muted">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items · {formatPrice(Number(order.total))}</p>
              </div>
              <div className="text-right">
                <span className="inline-block border border-gold/30 px-3 py-1.5 text-[10px] uppercase tracking-luxe text-gold">{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>
                <p className="mt-3 text-[11px] text-muted">Payment: {order.paymentStatus.toLowerCase().replace('_', ' ')}</p>
                <ArrowRight className="ml-auto mt-3 h-4 w-4 text-muted transition-transform group-hover:translate-x-1 group-hover:text-gold" />
              </div>
            </div>
          </Link>
        )) : (
          <EmptyState icon={<Package className="h-8 w-8" strokeWidth={1.2} />} title="No orders yet" description="When you place an order, you can track every step of its journey here." action={{ label: 'Start shopping', href: '/shop' }} />
        )}
      </div>
    </div>
  );
}

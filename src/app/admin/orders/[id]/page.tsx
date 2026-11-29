import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { ORDER_STATUS_LABELS } from '@/lib/constants';
import { dateLabel, formatPrice } from '@/lib/utils';
import { AdminOrderControls } from '@/components/admin/AdminOrderControls';

export const dynamic = 'force-dynamic';

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, payment: true, logs: { orderBy: { createdAt: 'asc' } }, user: { select: { name: true, email: true, phone: true } } },
  });
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <Link href="/admin/orders" className="link-gold"><ArrowLeft className="h-3.5 w-3.5" /> All orders</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">{order.orderNumber}</p><h2 className="mt-2 font-display text-3xl">{ORDER_STATUS_LABELS[order.status]}</h2><p className="mt-2 text-xs text-muted">Placed {dateLabel(order.createdAt)}</p></div>
        <p className="font-display text-3xl text-gold">{formatPrice(Number(order.total))}</p>
      </div>
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <section className="border border-ink-line bg-ink-card p-7">
            <p className="eyebrow">Items</p>
            <div className="mt-6 divide-y divide-ink-line">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div><p className="text-sm text-white">{item.name}</p><p className="mt-1 text-xs text-muted">SKU {item.sku}{item.variant ? ` · ${item.variant}` : ''} · Qty {item.quantity}</p></div>
                  <span className="text-sm">{formatPrice(Number(item.price) * item.quantity)}</span>
                </div>
              ))}
            </div>
          </section>
          <section className="border border-ink-line bg-ink-card p-7">
            <p className="eyebrow">Timeline</p>
            <div className="mt-6 space-y-4">
              {order.logs.map((log) => (
                <div key={log.id} className="border-l border-ink-line pl-5">
                  <p className="text-xs text-white">{ORDER_STATUS_LABELS[log.status] ?? log.status}</p>
                  {log.note && <p className="mt-1 text-xs text-muted">{log.note}</p>}
                  <p className="mt-1 text-[10px] text-muted/60">{dateLabel(log.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="space-y-6">
          <AdminOrderControls id={order.id} status={order.status} paymentStatus={order.paymentStatus} />
          <section className="border border-ink-line bg-ink-card p-7 text-xs leading-6 text-muted">
            <p className="eyebrow">Customer</p>
            <p className="mt-4 text-white">{order.user.name}</p>
            <p>{order.user.email}</p><p>{order.user.phone ?? '—'}</p>
            <div className="mt-5 border-t border-ink-line pt-5">
              <p className="text-white">Ship to</p>
              <p>{order.shipName}</p><p>{order.shipLine1}{order.shipLine2 ? `, ${order.shipLine2}` : ''}</p>
              <p>{order.shipCity}, {order.shipState} {order.shipPostalCode}</p><p>{order.shipCountry}</p>
            </div>
            <div className="mt-5 border-t border-ink-line pt-5">
              <p>Payment: {order.paymentProvider} · {order.paymentStatus.replace('_', ' ')}</p>
              {order.payment?.providerOrderId && <p className="mt-1 break-all">Provider order: {order.payment.providerOrderId}</p>}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

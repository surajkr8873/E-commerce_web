import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, Circle } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ORDER_STATUS_LABELS, ORDER_TRACK_STEPS } from '@/lib/constants';
import { cn, dateLabel, formatPrice } from '@/lib/utils';
import { OrderActions } from '@/components/account/OrderActions';

export const dynamic = 'force-dynamic';

export default async function OrderDetailPage({ params }: { params: { id: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;
  const order = await prisma.order.findFirst({
    where: { id: params.id, userId: user.id },
    include: { items: true, payment: true, logs: { orderBy: { createdAt: 'asc' } } },
  });
  if (!order) notFound();

  const failed = ['CANCELLED', 'RETURN_REQUESTED', 'RETURNED'].includes(order.status);
  const currentIndex = ORDER_TRACK_STEPS.indexOf(order.status as (typeof ORDER_TRACK_STEPS)[number]);

  return (
    <div>
      <Link href="/account/orders" className="link-gold">← All orders</Link>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Order {order.orderNumber}</p>
          <h2 className="mt-2 font-display text-3xl">Tracking</h2>
          <p className="mt-2 text-xs text-muted">Placed {dateLabel(order.createdAt, { day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</p>
        </div>
        <span className="border border-gold/30 px-4 py-2 text-[10px] uppercase tracking-luxe text-gold">{ORDER_STATUS_LABELS[order.status] ?? order.status}</span>
      </div>

      {!failed && currentIndex >= 0 && (
        <section className="mt-9 border border-ink-line bg-ink-card p-7">
          <div className="flex flex-wrap justify-between gap-6">
            {ORDER_TRACK_STEPS.map((step, index) => (
              <div key={step} className="flex min-w-[90px] flex-1 flex-col items-center text-center">
                <div className={cn('flex h-8 w-8 items-center justify-center rounded-full border text-[11px]', index <= currentIndex ? 'border-gold bg-gold text-ink' : 'border-ink-line text-muted')}>
                  {index <= currentIndex ? <Check className="h-4 w-4" /> : <Circle className="h-3 w-3" />}
                </div>
                <p className={cn('mt-3 text-[10px] uppercase tracking-luxe', index <= currentIndex ? 'text-white' : 'text-muted/60')}>{ORDER_STATUS_LABELS[step]}</p>
              </div>
            ))}
          </div>
          {order.estimatedDelivery && <p className="mt-8 border-t border-ink-line pt-5 text-xs text-muted">Estimated delivery: <span className="text-gold">{dateLabel(order.estimatedDelivery)}</span></p>}
        </section>
      )}

      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          <div className="border border-ink-line bg-ink-card p-7">
            <p className="eyebrow">Items</p>
            <div className="mt-6 space-y-5">
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 border-b border-ink-line pb-5 last:border-0 last:pb-0">
                  <div className="relative h-16 w-16 shrink-0 bg-ink-soft">
                    {item.image ? <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" /> : null}
                  </div>
                  <div className="min-w-0 flex-1"><p className="text-sm text-white">{item.name}</p><p className="mt-1 text-xs text-muted">SKU {item.sku}{item.variant ? ` · ${item.variant}` : ''} · Qty {item.quantity}</p></div>
                  <span className="text-sm">{formatPrice(Number(item.price) * item.quantity)}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="border border-ink-line bg-ink-card p-7">
            <p className="eyebrow">Status history</p>
            <div className="mt-6 space-y-4">
              {order.logs.map((log) => (
                <div key={log.id} className="flex gap-4 border-l border-ink-line pl-5">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold" />
                  <div><p className="text-xs text-white">{ORDER_STATUS_LABELS[log.status] ?? log.status}</p>{log.note && <p className="mt-1 text-xs text-muted">{log.note}</p>}<p className="mt-1 text-[10px] text-muted/60">{dateLabel(log.createdAt, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p></div>
                </div>
              ))}
            </div>
          </div>
          <OrderActions id={order.id} status={order.status} />
        </div>
        <aside className="h-fit border border-ink-line bg-ink-card p-7">
          <p className="eyebrow">Summary</p>
          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(Number(order.subtotal))}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="text-gold">− {formatPrice(Number(order.discount))}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{formatPrice(Number(order.shipping))}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd>{formatPrice(Number(order.tax))}</dd></div>
            <div className="flex justify-between border-t border-ink-line pt-4 text-lg"><dt>Total</dt><dd className="text-gold">{formatPrice(Number(order.total))}</dd></div>
          </dl>
          <div className="mt-8 border-t border-ink-line pt-6 text-xs leading-6 text-muted">
            <p className="text-white">{order.shipName}</p>
            <p>{order.shipLine1}{order.shipLine2 ? `, ${order.shipLine2}` : ''}</p>
            <p>{order.shipCity}, {order.shipState} {order.shipPostalCode}</p>
            <p>{order.shipCountry} · {order.shipPhone}</p>
            <p className="mt-3">Payment: {order.paymentProvider} · {order.paymentStatus.toLowerCase().replace('_', ' ')}</p>
          </div>
        </aside>
      </section>
    </div>
  );
}

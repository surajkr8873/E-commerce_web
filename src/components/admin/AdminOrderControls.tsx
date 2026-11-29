'use client';

import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';

const statuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'RETURN_REQUESTED', 'RETURNED'];

export function AdminOrderControls({ id, status, paymentStatus }: { id: string; status: string; paymentStatus: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [nextStatus, setNextStatus] = useState(status);
  const [nextPayment, setNextPayment] = useState(paymentStatus);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  async function updateStatus(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const response = await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus, note }),
    });
    const data = (await response.json()) as { error?: string };
    toast(data.error ?? 'Order status updated', response.ok ? 'success' : 'error');
    if (response.ok) { setNote(''); router.refresh(); }
    setBusy(false);
  }

  async function updatePayment() {
    setBusy(true);
    const response = await fetch(`/api/admin/orders/${id}/payment`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextPayment }),
    });
    const data = (await response.json()) as { error?: string };
    toast(data.error ?? 'Payment status updated', response.ok ? 'success' : 'error');
    if (response.ok) router.refresh();
    setBusy(false);
  }

  return (
    <div className="space-y-6 border border-ink-line bg-ink-card p-7">
      <div><p className="eyebrow">Fulfilment controls</p><h3 className="mt-2 font-display text-xl">Update this order</h3></div>
      <form onSubmit={updateStatus} className="space-y-4">
        <div><label className="label">Order status</label><select className="input" value={nextStatus} onChange={(event) => setNextStatus(event.target.value)}>{statuses.map((item) => <option key={item} value={item}>{item.replaceAll('_', ' ')}</option>)}</select></div>
        <div><label className="label">Internal note</label><textarea rows={2} className="input" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Optional note for the activity log" /></div>
        <button disabled={busy} className="btn-gold">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Update status</button>
      </form>
      <div className="border-t border-ink-line pt-5">
        <label className="label">Payment status (manual reconciliation)</label>
        <div className="flex gap-2">
          <select className="input" value={nextPayment} onChange={(event) => setNextPayment(event.target.value)}>
            {['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'COD_PENDING'].map((item) => <option key={item} value={item}>{item.replace('_', ' ')}</option>)}
          </select>
          <button disabled={busy} onClick={() => void updatePayment()} className="btn-outline !px-4">Save</button>
        </div>
        <p className="mt-2 text-[11px] text-muted">Use only for cash collections or refunds confirmed outside the gateway.</p>
      </div>
    </div>
  );
}

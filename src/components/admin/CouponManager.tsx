'use client';

import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';
import { cn, dateLabel, formatPrice } from '@/lib/utils';

type Coupon = {
  id: string;
  code: string;
  description: string | null;
  type: 'PERCENT' | 'FIXED';
  value: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  usageLimit: number | null;
  usedCount: number;
  expiresAt: string | Date | null;
  isActive: boolean;
};

const blank: Record<string, string | boolean> = { code: '', description: '', type: 'PERCENT', value: '10', minOrderAmount: '0', maxDiscount: '', usageLimit: '', expiresAt: '', isActive: true };

export function CouponManager({ coupons }: { coupons: Coupon[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState(coupons);
  const [form, setForm] = useState<Record<string, string | boolean>>(blank);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const payload = {
      code: String(form.code),
      description: String(form.description),
      type: form.type,
      value: Number(form.value),
      minOrderAmount: Number(form.minOrderAmount),
      maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      expiresAt: form.expiresAt ? new Date(String(form.expiresAt)).toISOString() : null,
      isActive: Boolean(form.isActive),
    };
    const response = await fetch('/api/admin/coupons', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { coupon?: Coupon; error?: string };
    if (response.ok && data.coupon) {
      setRows((current) => [data.coupon as Coupon, ...current]);
      setForm(blank);
      setShowForm(false);
      toast('Coupon created');
      router.refresh();
    } else toast(data.error ?? 'Could not create coupon', 'error');
    setBusy(false);
  }

  async function toggle(coupon: Coupon) {
    const response = await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...coupon, isActive: !coupon.isActive, expiresAt: coupon.expiresAt ? new Date(coupon.expiresAt).toISOString() : null }),
    });
    if (response.ok) {
      setRows((current) => current.map((c) => c.id === coupon.id ? { ...c, isActive: !c.isActive } : c));
      toast(coupon.isActive ? 'Coupon disabled' : 'Coupon enabled');
      router.refresh();
    } else toast('Could not update coupon', 'error');
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this coupon?')) return;
    const response = await fetch(`/api/admin/coupons/${id}`, { method: 'DELETE' });
    if (response.ok) { setRows((current) => current.filter((c) => c.id !== id)); toast('Coupon deleted'); router.refresh(); }
    else toast('Could not delete coupon', 'error');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="eyebrow">Promotions</p><h2 className="mt-2 font-display text-3xl">Coupons</h2></div>
        <button onClick={() => setShowForm(!showForm)} className="btn-gold"><Plus className="h-4 w-4" /> New coupon</button>
      </div>
      {showForm && (
        <form onSubmit={submit} className="grid gap-4 border border-ink-line bg-ink-card p-7 sm:grid-cols-2">
          {[
            ['code', 'Code', 'VELMAX10'],
            ['description', 'Description', '10% off your order'],
            ['value', 'Value', '10'],
            ['minOrderAmount', 'Minimum order', '0'],
            ['maxDiscount', 'Maximum discount (optional)', '5000'],
            ['usageLimit', 'Usage limit (optional)', '100'],
          ].map(([key, label, placeholder]) => (
            <div key={key}><label className="label">{label}</label><input className="input" required={key === 'code' || key === 'value'} value={String(form[key] ?? '')} onChange={(event) => setForm({ ...form, [key]: event.target.value })} placeholder={placeholder} /></div>
          ))}
          <div><label className="label">Type</label><select className="input" value={String(form.type)} onChange={(event) => setForm({ ...form, type: event.target.value })}><option value="PERCENT">Percentage</option><option value="FIXED">Fixed amount</option></select></div>
          <div><label className="label">Expires at (optional)</label><input type="datetime-local" className="input" value={String(form.expiresAt ?? '')} onChange={(event) => setForm({ ...form, expiresAt: event.target.value })} /></div>
          <div className="sm:col-span-2 flex gap-3">
            <button disabled={busy} className="btn-gold">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create coupon</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline"><X className="h-4 w-4" /> Cancel</button>
          </div>
        </form>
      )}
      <div className="overflow-x-auto border border-ink-line bg-ink-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ink-line text-[10px] uppercase tracking-luxe text-muted"><tr><th className="px-5 py-4">Code</th><th className="px-5 py-4">Discount</th><th className="px-5 py-4">Usage</th><th className="px-5 py-4">Expires</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Actions</th></tr></thead>
          <tbody className="divide-y divide-ink-line">
            {rows.map((coupon) => (
              <tr key={coupon.id}>
                <td className="px-5 py-4"><p className="text-white">{coupon.code}</p><p className="mt-1 text-xs text-muted">{coupon.description ?? '—'}</p></td>
                <td className="px-5 py-4">{coupon.type === 'PERCENT' ? `${Number(coupon.value)}%` : formatPrice(Number(coupon.value))}<p className="mt-1 text-xs text-muted">Min {formatPrice(Number(coupon.minOrderAmount))}</p></td>
                <td className="px-5 py-4 text-xs text-muted">{coupon.usedCount}{coupon.usageLimit ? ` / ${coupon.usageLimit}` : ''}</td>
                <td className="px-5 py-4 text-xs text-muted">{coupon.expiresAt ? dateLabel(coupon.expiresAt) : 'Never'}</td>
                <td className="px-5 py-4"><button onClick={() => void toggle(coupon)} className={cn('text-[10px] uppercase tracking-luxe', coupon.isActive ? 'text-gold' : 'text-muted')}>{coupon.isActive ? 'Active' : 'Disabled'}</button></td>
                <td className="px-5 py-4 text-right"><button onClick={() => void remove(coupon.id)} aria-label="Delete coupon" className="p-2 text-muted hover:text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={6} className="px-5 py-10 text-center text-sm text-muted">No coupons yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

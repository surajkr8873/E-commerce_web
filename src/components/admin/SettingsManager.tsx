'use client';

import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';

export type SettingsMap = {
  shipping?: { freeThreshold?: number; fee?: number; codEnabled?: boolean };
  tax?: { rate?: number; enabled?: boolean };
  store?: { name?: string; tagline?: string; currency?: string };
};

export function SettingsManager({ initial }: { initial: SettingsMap }) {
  const router = useRouter();
  const { toast } = useToast();
  const [shipping, setShipping] = useState({ freeThreshold: initial.shipping?.freeThreshold ?? 49999, fee: initial.shipping?.fee ?? 490, codEnabled: initial.shipping?.codEnabled ?? true });
  const [tax, setTax] = useState({ rate: initial.tax?.rate ?? 0.18, enabled: initial.tax?.enabled ?? true });
  const [store, setStore] = useState({ name: initial.store?.name ?? 'VELMAX', tagline: initial.store?.tagline ?? 'Technology. Refined.', currency: initial.store?.currency ?? 'INR' });
  const [busy, setBusy] = useState('');

  async function save(key: 'shipping' | 'tax' | 'store', value: object) {
    setBusy(key);
    const response = await fetch('/api/admin/settings', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, value }),
    });
    const data = (await response.json()) as { error?: string };
    toast(data.error ?? `${key} settings saved`, response.ok ? 'success' : 'error');
    if (response.ok) router.refresh();
    setBusy('');
  }

  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Configuration</p><h2 className="mt-2 font-display text-3xl">Settings</h2></div>
      <section className="border border-ink-line bg-ink-card p-7">
        <p className="eyebrow">Shipping</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div><label className="label">Free shipping above (₹)</label><input type="number" min="0" className="input" value={shipping.freeThreshold} onChange={(e) => setShipping({ ...shipping, freeThreshold: Number(e.target.value) })} /></div>
          <div><label className="label">Flat shipping fee (₹)</label><input type="number" min="0" className="input" value={shipping.fee} onChange={(e) => setShipping({ ...shipping, fee: Number(e.target.value) })} /></div>
          <div className="flex items-end pb-3"><label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={shipping.codEnabled} onChange={(e) => setShipping({ ...shipping, codEnabled: e.target.checked })} className="accent-[#D6B46A]" /> Enable cash on delivery</label></div>
        </div>
        <button disabled={busy === 'shipping'} onClick={() => void save('shipping', shipping)} className="btn-gold mt-6">{busy === 'shipping' ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save shipping</button>
      </section>
      <section className="border border-ink-line bg-ink-card p-7">
        <p className="eyebrow">Tax</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div><label className="label">Tax rate (decimal, e.g. 0.18)</label><input type="number" min="0" max="1" step="0.01" className="input" value={tax.rate} onChange={(e) => setTax({ ...tax, rate: Number(e.target.value) })} /></div>
          <div className="flex items-end pb-3"><label className="flex items-center gap-2 text-xs text-muted"><input type="checkbox" checked={tax.enabled} onChange={(e) => setTax({ ...tax, enabled: e.target.checked })} className="accent-[#D6B46A]" /> Apply tax to orders</label></div>
        </div>
        <button disabled={busy === 'tax'} onClick={() => void save('tax', tax)} className="btn-gold mt-6">{busy === 'tax' ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save tax</button>
      </section>
      <section className="border border-ink-line bg-ink-card p-7">
        <p className="eyebrow">Store identity</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div><label className="label">Name</label><input className="input" value={store.name} onChange={(e) => setStore({ ...store, name: e.target.value })} /></div>
          <div><label className="label">Tagline</label><input className="input" value={store.tagline} onChange={(e) => setStore({ ...store, tagline: e.target.value })} /></div>
          <div><label className="label">Currency</label><input className="input" value={store.currency} onChange={(e) => setStore({ ...store, currency: e.target.value })} /></div>
        </div>
        <button disabled={busy === 'store'} onClick={() => void save('store', store)} className="btn-gold mt-6">{busy === 'store' ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save store</button>
        <p className="mt-4 text-[11px] text-muted">Payment, email and storage credentials are configured via environment variables, not here.</p>
      </section>
    </div>
  );
}

'use client';

import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Loader2, Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';
import { cn } from '@/lib/utils';

type Banner = { id: string; title: string; subtitle: string | null; image: string; href: string; position: string; isActive: boolean; sortOrder: number };

const blank = { title: '', subtitle: '', image: '', href: '/shop', position: 'home-hero', sortOrder: 0, isActive: true };

export function BannerManager({ banners }: { banners: Banner[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState(banners);
  const [form, setForm] = useState<Record<string, string | number | boolean>>(blank);
  const [showForm, setShowForm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const response = await fetch('/api/admin/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    const data = (await response.json()) as { banner?: Banner; error?: string };
    if (response.ok && data.banner) {
      setRows((current) => [...current, data.banner as Banner]);
      setForm(blank);
      setShowForm(false);
      toast('Banner created');
      router.refresh();
    } else toast(data.error ?? 'Could not create banner', 'error');
    setBusy(false);
  }

  async function toggle(banner: Banner) {
    const response = await fetch(`/api/admin/banners/${banner.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...banner, isActive: !banner.isActive }),
    });
    if (response.ok) {
      setRows((current) => current.map((b) => b.id === banner.id ? { ...b, isActive: !b.isActive } : b));
      toast(banner.isActive ? 'Banner hidden' : 'Banner published');
      router.refresh();
    } else toast('Could not update banner', 'error');
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this banner?')) return;
    const response = await fetch(`/api/admin/banners/${id}`, { method: 'DELETE' });
    if (response.ok) { setRows((current) => current.filter((b) => b.id !== id)); toast('Banner deleted'); router.refresh(); }
    else toast('Could not delete banner', 'error');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="eyebrow">Storefront</p><h2 className="mt-2 font-display text-3xl">Banners</h2></div>
        <button onClick={() => setShowForm(!showForm)} className="btn-gold"><Plus className="h-4 w-4" /> New banner</button>
      </div>
      {showForm && (
        <form onSubmit={submit} className="grid gap-4 border border-ink-line bg-ink-card p-7 sm:grid-cols-2">
          {[['title', 'Title'], ['subtitle', 'Subtitle'], ['image', 'Image URL'], ['href', 'Link (starts with /)'], ['position', 'Position'], ['sortOrder', 'Sort order']].map(([key, label]) => (
            <div key={key}><label className="label">{label}</label><input className="input" required={['title', 'image', 'href'].includes(key)} value={String(form[key] ?? '')} onChange={(event) => setForm({ ...form, [key]: key === 'sortOrder' ? Number(event.target.value) : event.target.value })} /></div>
          ))}
          <div className="sm:col-span-2 flex gap-3">
            <button disabled={busy} className="btn-gold">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Create banner</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-outline"><X className="h-4 w-4" /> Cancel</button>
          </div>
        </form>
      )}
      <div className="space-y-4">
        {rows.map((banner) => (
          <div key={banner.id} className="flex flex-col gap-5 border border-ink-line bg-ink-card p-5 sm:flex-row sm:items-center">
            <div className="relative h-28 w-full shrink-0 bg-ink-soft sm:w-48">{banner.image && <Image src={banner.image} alt={banner.title} fill sizes="192px" className="object-cover" unoptimized />}</div>
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl">{banner.title}</p>
              <p className="mt-1 text-xs text-muted">{banner.subtitle ?? '—'}</p>
              <p className="mt-2 text-[11px] text-muted">{banner.position} · {banner.href} · order {banner.sortOrder}</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => void toggle(banner)} className={cn('text-[10px] uppercase tracking-luxe', banner.isActive ? 'text-gold' : 'text-muted')}>{banner.isActive ? 'Published' : 'Hidden'}</button>
              <button onClick={() => void remove(banner.id)} aria-label="Delete banner" className="p-2 text-muted hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {!rows.length && <p className="border border-ink-line p-10 text-center text-sm text-muted">No banners yet.</p>}
      </div>
    </div>
  );
}

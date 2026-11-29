'use client';

import { useRouter } from 'next/navigation';
import { Mail, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';
import { dateLabel } from '@/lib/utils';

type Subscriber = { id: string; email: string; isActive: boolean; createdAt: string | Date };

export function NewsletterManager({ subscribers }: { subscribers: Subscriber[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState(subscribers);

  async function remove(id: string) {
    if (!window.confirm('Remove this subscriber?')) return;
    const response = await fetch(`/api/admin/newsletter?id=${id}`, { method: 'DELETE' });
    if (response.ok) { setRows((current) => current.filter((s) => s.id !== id)); toast('Subscriber removed'); router.refresh(); }
    else toast('Could not remove subscriber', 'error');
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="eyebrow">Audience</p><h2 className="mt-2 font-display text-3xl">Newsletter</h2></div>
        <p className="text-xs text-muted">{rows.length} subscribers</p>
      </div>
      <div className="overflow-x-auto border border-ink-line bg-ink-card">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-ink-line text-[10px] uppercase tracking-luxe text-muted"><tr><th className="px-5 py-4">Email</th><th className="px-5 py-4">Subscribed</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-ink-line">
            {rows.map((subscriber) => (
              <tr key={subscriber.id}>
                <td className="px-5 py-4"><span className="flex items-center gap-2 text-white"><Mail className="h-3.5 w-3.5 text-gold" /> {subscriber.email}</span></td>
                <td className="px-5 py-4 text-xs text-muted">{dateLabel(subscriber.createdAt)}</td>
                <td className="px-5 py-4 text-[10px] uppercase tracking-luxe text-gold">{subscriber.isActive ? 'Active' : 'Unsubscribed'}</td>
                <td className="px-5 py-4 text-right"><button onClick={() => void remove(subscriber.id)} aria-label="Remove subscriber" className="p-2 text-muted hover:text-red-400"><Trash2 className="h-4 w-4" /></button></td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-muted">No subscribers yet.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

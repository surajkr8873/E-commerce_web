'use client';

import { useRouter } from 'next/navigation';
import { Check, Loader2, X } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';
import { dateLabel } from '@/lib/utils';

type Review = {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string | Date;
  user: { name: string; email: string };
  product: { name: string; slug: string };
};

export function ReviewManager({ reviews }: { reviews: Review[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState(reviews);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function moderate(id: string, status: 'APPROVED' | 'REJECTED' | 'PENDING') {
    setBusyId(id);
    const response = await fetch(`/api/admin/reviews/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }),
    });
    const data = (await response.json()) as { error?: string };
    if (response.ok) {
      setRows((current) => current.map((r) => r.id === id ? { ...r, status } : r));
      toast(`Review ${status.toLowerCase()}`);
      router.refresh();
    } else toast(data.error ?? 'Could not update review', 'error');
    setBusyId(null);
  }

  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Community</p><h2 className="mt-2 font-display text-3xl">Reviews</h2></div>
      <div className="space-y-4">
        {rows.map((review) => (
          <div key={review.id} className="border border-ink-line bg-ink-card p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-sm text-white">{review.title ?? review.product.name}</p>
                <p className="mt-1 text-xs text-muted">{review.user.name} · {review.user.email} · {dateLabel(review.createdAt)}</p>
                <p className="mt-1 text-gold">{'★'.repeat(review.rating)}</p>
              </div>
              <span className="border border-ink-line px-3 py-1.5 text-[10px] uppercase tracking-luxe text-muted">{review.status}</span>
            </div>
            <p className="mt-4 text-sm leading-7 text-muted">{review.body}</p>
            <div className="mt-5 flex gap-2">
              {review.status !== 'APPROVED' && <button disabled={busyId === review.id} onClick={() => void moderate(review.id, 'APPROVED')} className="btn-outline !px-4 !py-2.5 !text-[9px]"><Check className="h-3.5 w-3.5" /> Approve</button>}
              {review.status !== 'REJECTED' && <button disabled={busyId === review.id} onClick={() => void moderate(review.id, 'REJECTED')} className="btn-dark !px-4 !py-2.5 !text-[9px]"><X className="h-3.5 w-3.5" /> Reject</button>}
              {busyId === review.id && <Loader2 className="h-4 w-4 animate-spin text-gold" />}
            </div>
          </div>
        ))}
        {!rows.length && <p className="border border-ink-line p-10 text-center text-sm text-muted">No reviews yet.</p>}
      </div>
    </div>
  );
}

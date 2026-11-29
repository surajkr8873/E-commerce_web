'use client';

import { useRouter } from 'next/navigation';
import { Download, Loader2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';

export function OrderActions({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [action, setAction] = useState<'cancel' | 'return' | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!action) return;
    setBusy(true);
    const response = await fetch(`/api/orders/${id}/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    });
    const data = (await response.json()) as { message?: string; error?: string };
    toast(data.error ?? data.message ?? 'Request submitted', response.ok ? 'success' : 'error');
    if (response.ok) { setReason(''); setAction(null); router.refresh(); }
    setBusy(false);
  }

  const canCancel = ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(status);
  const canReturn = status === 'DELIVERED';

  return (
    <div className="border-t border-ink-line pt-6">
      <a href={`/api/orders/${id}/invoice`} className="btn-outline !px-5 !py-3"><Download className="h-4 w-4" /> Download invoice</a>
      {(canCancel || canReturn) && (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <div className="flex flex-wrap gap-2">
            {canCancel && <button type="button" onClick={() => setAction('cancel')} className={`text-[10px] uppercase tracking-luxe ${action === 'cancel' ? 'text-gold' : 'text-muted hover:text-white'}`}><XCircle className="mr-1 inline h-3.5 w-3.5" /> Request cancellation</button>}
            {canReturn && <button type="button" onClick={() => setAction('return')} className={`text-[10px] uppercase tracking-luxe ${action === 'return' ? 'text-gold' : 'text-muted hover:text-white'}`}><RotateCcw className="mr-1 inline h-3.5 w-3.5" /> Request return</button>}
          </div>
          {action && (
            <>
              <textarea required minLength={5} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Please tell us why" className="input" />
              <button disabled={busy} className="btn-gold !px-5 !py-3">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit request'}</button>
            </>
          )}
        </form>
      )}
    </div>
  );
}

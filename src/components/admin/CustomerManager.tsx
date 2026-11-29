'use client';

import { useRouter } from 'next/navigation';
import { Loader2, Search, UserX, UserCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';
import { cn, dateLabel } from '@/lib/utils';

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  emailVerified: string | Date | null;
  createdAt: string | Date;
  _count: { orders: number };
};

export function CustomerManager({ customers }: { customers: Customer[] }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rows, setRows] = useState(customers);
  const [query, setQuery] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const filtered = useMemo(() => rows.filter((c) => `${c.name} ${c.email} ${c.phone ?? ''}`.toLowerCase().includes(query.toLowerCase())), [rows, query]);

  async function toggle(customer: Customer) {
    setBusyId(customer.id);
    const response = await fetch(`/api/admin/customers/${customer.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !customer.isActive }),
    });
    const data = (await response.json()) as { error?: string };
    if (response.ok) {
      setRows((current) => current.map((c) => c.id === customer.id ? { ...c, isActive: !c.isActive } : c));
      toast(customer.isActive ? 'Customer restricted' : 'Customer restored');
      router.refresh();
    } else toast(data.error ?? 'Could not update customer', 'error');
    setBusyId(null);
  }

  return (
    <div className="space-y-6">
      <div><p className="eyebrow">Relationships</p><h2 className="mt-2 font-display text-3xl">Customers</h2></div>
      <div className="relative max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input className="input !pl-10" placeholder="Search name, email or phone" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
      <div className="overflow-x-auto border border-ink-line bg-ink-card">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-ink-line text-[10px] uppercase tracking-luxe text-muted"><tr><th className="px-5 py-4">Customer</th><th className="px-5 py-4">Orders</th><th className="px-5 py-4">Joined</th><th className="px-5 py-4">Status</th><th className="px-5 py-4 text-right">Action</th></tr></thead>
          <tbody className="divide-y divide-ink-line">
            {filtered.map((customer) => (
              <tr key={customer.id}>
                <td className="px-5 py-4"><p className="text-white">{customer.name}</p><p className="mt-1 text-xs text-muted">{customer.email} · {customer.phone ?? '—'}</p></td>
                <td className="px-5 py-4">{customer._count.orders}</td>
                <td className="px-5 py-4 text-xs text-muted">{dateLabel(customer.createdAt)}</td>
                <td className="px-5 py-4"><span className={cn('text-[10px] uppercase tracking-luxe', customer.isActive ? 'text-gold' : 'text-red-400')}>{customer.isActive ? 'Active' : 'Restricted'}</span></td>
                <td className="px-5 py-4 text-right">
                  <button disabled={busyId === customer.id} onClick={() => void toggle(customer)} className="inline-flex items-center gap-2 text-[10px] uppercase tracking-luxe text-muted hover:text-white disabled:opacity-50">
                    {busyId === customer.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : customer.isActive ? <UserX className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                    {customer.isActive ? 'Restrict' : 'Restore'}
                  </button>
                </td>
              </tr>
            ))}
            {!filtered.length && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-muted">No customers found.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

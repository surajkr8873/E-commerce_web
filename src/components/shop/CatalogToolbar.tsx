'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SORT_OPTIONS } from '@/lib/constants';

export function SortSelect({ current }: { current?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <select
      value={current ?? 'relevant'}
      onChange={(event) => {
        const next = new URLSearchParams(params.toString());
        next.set('sort', event.target.value);
        next.delete('page');
        router.push(`${pathname}?${next.toString()}`, { scroll: false });
      }}
      aria-label="Sort products"
      className="border border-ink-line bg-ink-card px-4 py-3 text-xs text-white outline-none focus:border-gold"
    >
      {SORT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  );
}

export function ActiveQuery({ query }: { query: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <span className="inline-flex items-center gap-2 border border-ink-line bg-ink-card px-3 py-1.5 text-xs text-muted">
      “{query}”
      <button
        aria-label="Clear search query"
        onClick={() => {
          const next = new URLSearchParams(params.toString());
          next.delete('q');
          router.push(`${pathname}${next.size ? `?${next.toString()}` : ''}`, { scroll: false });
        }}
        className="hover:text-gold"
      ><X className="h-3.5 w-3.5" /></button>
    </span>
  );
}

export function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  if (totalPages <= 1) return null;
  function go(target: number) {
    const next = new URLSearchParams(params.toString());
    next.set('page', String(target));
    router.push(`${pathname}?${next.toString()}`);
  }
  return (
    <nav className="mt-14 flex items-center justify-center gap-2" aria-label="Pagination">
      <button onClick={() => go(page - 1)} disabled={page <= 1} className="flex h-10 w-10 items-center justify-center border border-ink-line text-white disabled:opacity-30 hover:border-gold hover:text-gold"><ChevronLeft className="h-4 w-4" /></button>
      {Array.from({ length: totalPages }, (_, i) => i + 1).filter((n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1).map((n, index, array) => (
        <span key={n} className="flex items-center gap-2">
          {index > 0 && n - array[index - 1] > 1 && <span className="px-1 text-muted">…</span>}
          <button onClick={() => go(n)} className={`h-10 w-10 border text-xs transition-colors ${n === page ? 'border-gold bg-gold text-ink' : 'border-ink-line text-muted hover:border-gold hover:text-white'}`}>{n}</button>
        </span>
      ))}
      <button onClick={() => go(page + 1)} disabled={page >= totalPages} className="flex h-10 w-10 items-center justify-center border border-ink-line text-white disabled:opacity-30 hover:border-gold hover:text-gold"><ChevronRight className="h-4 w-4" /></button>
    </nav>
  );
}

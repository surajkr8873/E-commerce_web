'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/utils';

type Facet = { name: string; slug: string; count: number };
type Props = {
  facets: { brands: Facet[]; categories: Facet[]; maxPrice: number };
  activeCategory?: string;
};

export function FilterPanel({ facets, activeCategory }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState(params.get('maxPrice') ?? String(Math.ceil(facets.maxPrice)));

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function applyPrice() {
    const numeric = Number(maxPrice);
    setParam('maxPrice', Number.isFinite(numeric) && numeric < facets.maxPrice ? String(numeric) : null);
  }

  const current = {
    category: activeCategory ?? params.get('category'),
    brand: params.get('brand'),
    rating: params.get('rating'),
    available: params.get('available') === 'true',
    discounted: params.get('discounted') === 'true',
    newArrivals: params.get('newArrivals') === 'true',
  };
  const activeCount = [current.brand, current.rating, current.available, current.discounted, current.newArrivals, params.get('maxPrice')].filter(Boolean).length;

  const panel = (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <p className="eyebrow">Refine</p>
        {activeCount > 0 && (
          <button onClick={() => router.push(pathname, { scroll: false })} className="flex items-center gap-1 text-[10px] uppercase tracking-luxe text-gold hover:text-gold-soft">
            <X className="h-3 w-3" /> Clear all
          </button>
        )}
      </div>

      {!activeCategory && (
        <FilterGroup title="Category">
          {facets.categories.map((category) => (
            <FilterOption key={category.slug} label={category.name} count={category.count} active={current.category === category.slug} onClick={() => setParam('category', current.category === category.slug ? null : category.slug)} />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Brand">
        <div className="no-scrollbar max-h-56 space-y-2.5 overflow-y-auto pr-1">
          {facets.brands.map((brand) => (
            <FilterOption key={brand.slug} label={brand.name} count={brand.count} active={current.brand === brand.slug} onClick={() => setParam('brand', current.brand === brand.slug ? null : brand.slug)} />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Price">
        <div className="pt-1">
          <div className="flex justify-between text-xs text-muted"><span>₹0</span><span>{formatPrice(Number(maxPrice) || 0)}</span></div>
          <input
            type="range"
            min={0}
            max={Math.ceil(facets.maxPrice)}
            step={1000}
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            onMouseUp={applyPrice}
            onTouchEnd={applyPrice}
            className="mt-4 w-full accent-[#D6B46A]"
          />
          <button onClick={applyPrice} className="mt-3 text-[10px] uppercase tracking-luxe text-gold">Apply price</button>
        </div>
      </FilterGroup>

      <FilterGroup title="Customer rating">
        {[4, 3].map((rating) => (
          <FilterOption key={rating} label={`${rating}★ & above`} active={current.rating === String(rating)} onClick={() => setParam('rating', current.rating === String(rating) ? null : String(rating))} />
        ))}
      </FilterGroup>

      <FilterGroup title="Availability & offers">
        <FilterOption label="In stock only" active={current.available} onClick={() => setParam('available', current.available ? null : 'true')} />
        <FilterOption label="Discounted products" active={current.discounted} onClick={() => setParam('discounted', current.discounted ? null : 'true')} />
        <FilterOption label="New arrivals" active={current.newArrivals} onClick={() => setParam('newArrivals', current.newArrivals ? null : 'true')} />
      </FilterGroup>
    </div>
  );

  return (
    <>
      <button onClick={() => setMobileOpen(true)} className="btn-outline mb-5 w-full lg:hidden"><SlidersHorizontal className="h-4 w-4" /> Filters {activeCount > 0 ? `(${activeCount})` : ''}</button>
      <aside className="hidden lg:block">{panel}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] bg-ink/95 p-6 lg:hidden">
          <div className="mb-6 flex items-center justify-between"><span className="eyebrow">Filters</span><button onClick={() => setMobileOpen(false)} aria-label="Close filters"><X className="h-5 w-5" /></button></div>
          <div className="max-h-[80vh] overflow-y-auto">{panel}</div>
          <button onClick={() => setMobileOpen(false)} className="btn-gold mt-6 w-full">Show results</button>
        </div>
      )}
    </>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-t border-ink-line pt-6">
      <button onClick={() => setOpen(!open)} className="mb-4 flex w-full items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-white">
        {title} <ChevronDown className={cn('h-3.5 w-3.5 text-muted transition-transform', !open && '-rotate-90')} />
      </button>
      {open && <div className="space-y-2.5">{children}</div>}
    </div>
  );
}

function FilterOption({ label, count, active, onClick }: { label: string; count?: number; active?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 text-left text-sm transition-colors hover:text-gold">
      <span className={cn('flex h-4 w-4 shrink-0 items-center justify-center border', active ? 'border-gold bg-gold' : 'border-muted/40')}>
        {active && <span className="h-1.5 w-1.5 bg-ink" />}
      </span>
      <span className={cn('flex-1', active ? 'text-white' : 'text-muted')}>{label}</span>
      {count !== undefined && <span className="text-[11px] text-muted/50">{count}</span>}
    </button>
  );
}

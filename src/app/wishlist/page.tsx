'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, Loader2, ShoppingBag, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { ProductCardData } from '@/types';
import { formatPrice } from '@/lib/utils';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCart, useToast } from '@/components/providers/AppProviders';

export default function WishlistPage() {
  const [items, setItems] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const { add } = useCart();
  const { toast } = useToast();

  const load = useCallback(async () => {
    const response = await fetch('/api/wishlist', { cache: 'no-store' });
    if (response.ok) { const data = (await response.json()) as { items: ProductCardData[] }; setItems(data.items); }
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function remove(id: string) {
    setBusyId(id);
    const response = await fetch(`/api/wishlist/${id}`, { method: 'DELETE' });
    if (response.ok) { setItems((current) => current.filter((item) => item.id !== id)); toast('Removed from wishlist'); }
    setBusyId(null);
  }

  async function moveToCart(id: string) {
    setBusyId(id);
    const response = await fetch(`/api/wishlist/${id}`, { method: 'POST' });
    const data = (await response.json()) as { error?: string };
    if (response.ok) { setItems((current) => current.filter((item) => item.id !== id)); await add(id, 1); }
    else toast(data.error ?? 'Could not move item', 'error');
    setBusyId(null);
  }

  if (loading) return <div className="container-velmax py-20"><div className="h-10 w-52 skeleton" /><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-80 skeleton" />)}</div></div>;

  return (
    <div className="container-velmax py-14">
      <p className="eyebrow">Saved for later</p>
      <h1 className="mt-3 font-display text-5xl">Your Wishlist</h1>
      <p className="mt-3 text-sm text-muted">{items.length} {items.length === 1 ? 'piece' : 'pieces'} you love.</p>
      <div className="mt-12">
        {items.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <article key={item.id} className="product-card group">
                <div className="relative aspect-square overflow-hidden bg-ink-soft">
                  <Link href={`/product/${item.slug}`}><Image src={item.image} alt={item.name} fill sizes="(max-width: 640px) 100vw, 25vw" className="object-cover transition-transform duration-700 group-hover:scale-105" /></Link>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-[10px] uppercase tracking-luxe text-muted">{item.brand.name}</p>
                  <Link href={`/product/${item.slug}`} className="mt-2 line-clamp-2 font-display text-lg leading-tight hover:text-gold">{item.name}</Link>
                  <p className="mt-3 text-sm text-gold">{formatPrice(item.discountPrice ?? item.price)}</p>
                  <div className="mt-5 flex gap-2">
                    <button disabled={busyId === item.id} onClick={() => void moveToCart(item.id)} className="btn-gold flex-1 !px-3 !py-3 !text-[9px]">
                      {busyId === item.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-3.5 w-3.5" />} Move to bag
                    </button>
                    <button disabled={busyId === item.id} onClick={() => void remove(item.id)} aria-label="Remove from wishlist" className="flex h-[42px] w-[42px] items-center justify-center border border-ink-line text-muted hover:border-red-400 hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState icon={<Heart className="h-8 w-8" strokeWidth={1.2} />} title="Nothing saved yet" description="Tap the heart on any product to keep it here for later." action={{ label: 'Discover products', href: '/shop' }} />
        )}
      </div>
    </div>
  );
}

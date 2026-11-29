'use client';

import { useRouter } from 'next/navigation';
import { Check, Heart, Loader2, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ProductDetailData } from '@/types';
import { cn, dateLabel } from '@/lib/utils';
import { Price } from '../ui/Price';
import { Rating } from '../ui/Rating';
import { useCart, useToast } from '../providers/AppProviders';

export function ProductPurchase({ product }: { product: ProductDetailData }) {
  const router = useRouter();
  const { add, loading } = useCart();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);

  const groups = useMemo(() => {
    const result: Record<string, { value: string; stock: number; id: string }[]> = {};
    for (const variant of product.variants) {
      result[variant.name] ??= [];
      result[variant.name].push({ value: variant.value, stock: variant.stock, id: variant.id });
    }
    return result;
  }, [product.variants]);

  useEffect(() => {
    setSelected(Object.fromEntries(Object.entries(groups).map(([name, options]) => [name, options[0]?.value ?? ''])));
  }, [groups]);

  const selectedVariantObjects = Object.entries(selected).map(([name, value]) => groups[name]?.find((option) => option.value === value)).filter(Boolean) as { value: string; stock: number; id: string }[];
  const available = selectedVariantObjects.length ? Math.min(...selectedVariantObjects.map((v) => v.stock), product.stock) : product.stock;
  const variantId = selectedVariantObjects[0]?.id ?? null;

  async function handleAdd(buyNow = false) {
    if (available < 1) { toast('This variant is out of stock', 'error'); return; }
    const ok = await add(product.id, quantity, variantId);
    if (ok && buyNow) router.push('/checkout');
  }

  async function toggleWishlist() {
    setWishBusy(true);
    try {
      const response = await fetch('/api/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ productId: product.id }) });
      const data = (await response.json()) as { saved?: boolean; error?: string };
      if (response.ok) { setSaved(Boolean(data.saved)); toast(data.saved ? 'Saved to wishlist' : 'Removed from wishlist'); }
      else toast(data.error ?? 'Please sign in to save items', 'error');
    } catch { toast('Please try again', 'error'); }
    finally { setWishBusy(false); }
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="eyebrow">{product.brand.name}</span>
        <span className="h-px w-8 bg-gold/50" />
        <span className="text-[10px] uppercase tracking-luxe text-muted">{product.category.name}</span>
      </div>
      <h1 className="mt-5 font-display text-4xl leading-[1.1] sm:text-5xl">{product.name}</h1>
      <div className="mt-5"><Rating rating={product.rating} count={product.reviewCount} /></div>
      <div className="mt-7 border-y border-ink-line py-6"><Price price={product.price} discountPrice={product.discountPrice} size="lg" /></div>

      {product.shortDesc && <p className="mt-6 text-sm leading-8 text-muted">{product.shortDesc}</p>}

      {Object.entries(groups).map(([name, options]) => (
        <div key={name} className="mt-7">
          <p className="label">{name}: <span className="text-white">{selected[name]}</span></p>
          <div className="flex flex-wrap gap-2">
            {options.map((option) => (
              <button
                key={option.id}
                disabled={option.stock < 1}
                onClick={() => setSelected((current) => ({ ...current, [name]: option.value }))}
                className={cn(
                  'min-w-[64px] border px-4 py-2.5 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-30',
                  selected[name] === option.value ? 'border-gold text-gold' : 'border-ink-line text-muted hover:border-muted hover:text-white',
                )}
              >
                {option.value}
              </button>
            ))}
          </div>
        </div>
      ))}

      <div className="mt-8">
        <p className="label">Quantity</p>
        <div className="flex items-center gap-4">
          <div className="flex items-center border border-ink-line">
            <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity" className="p-3 text-muted hover:text-white"><Minus className="h-3.5 w-3.5" /></button>
            <span className="w-8 text-center text-sm">{quantity}</span>
            <button onClick={() => setQuantity(Math.min(available || 1, quantity + 1))} aria-label="Increase quantity" className="p-3 text-muted hover:text-white"><Plus className="h-3.5 w-3.5" /></button>
          </div>
          <span className={cn('text-xs', available > 0 ? 'text-gold' : 'text-red-400')}>
            {available > 0 ? `${available} available` : 'Currently out of stock'}
          </span>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button onClick={() => void handleAdd(false)} disabled={loading || available < 1} className="btn-gold flex-1">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-4 w-4" />} Add to bag
        </button>
        <button onClick={() => void handleAdd(true)} disabled={loading || available < 1} className="btn-outline flex-1">Buy now</button>
        <button onClick={toggleWishlist} disabled={wishBusy} aria-label="Save to wishlist" className={cn('flex h-[52px] w-[52px] items-center justify-center border transition-colors', saved ? 'border-gold text-gold' : 'border-ink-line text-muted hover:border-gold hover:text-gold')}>
          <Heart className={cn('h-4 w-4', saved && 'fill-current')} />
        </button>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 border-t border-ink-line pt-6 text-[11px] text-muted">
        <span className="flex items-center gap-2"><Truck className="h-4 w-4 text-gold" /> Insured delivery</span>
        <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold" /> Authenticity guaranteed</span>
        <span className="flex items-center gap-2"><Check className="h-4 w-4 text-gold" /> 7-day replacement</span>
        <span className="flex items-center gap-2"><Star className="h-4 w-4 text-gold" /> Curated by VELMAX</span>
      </div>

      {Object.keys(product.specs).length > 0 && (
        <section className="mt-12">
          <h2 className="eyebrow">Technical specifications</h2>
          <dl className="mt-5 border-t border-ink-line">
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-6 border-b border-ink-line py-3.5 text-sm">
                <dt className="text-muted">{key}</dt><dd className="text-right text-white">{String(value)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      <ProductReviews product={product} />
    </div>
  );
}

function ProductReviews({ product }: { product: ProductDetailData }) {
  const router = useRouter();
  const { toast } = useToast();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch(`/api/products/${product.slug}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, title, body }),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (!response.ok) { toast(data.error ?? 'Could not submit review', 'error'); return; }
      toast(data.message ?? 'Thank you');
      setTitle(''); setBody('');
      router.refresh();
    } catch { toast('Please try again', 'error'); }
    finally { setBusy(false); }
  }

  return (
    <section className="mt-14 border-t border-ink-line pt-10">
      <div className="flex items-end justify-between">
        <div><p className="eyebrow">Community</p><h2 className="mt-2 font-display text-3xl">Customer reviews</h2></div>
        {product.reviews.length > 0 && <span className="text-sm text-gold">{product.avgRating.toFixed(1)} / 5</span>}
      </div>
      <div className="mt-7 space-y-5">
        {product.reviews.length ? product.reviews.map((review) => (
          <div key={review.id} className="border border-ink-line bg-ink-card p-5">
            <div className="flex items-center justify-between"><p className="text-sm font-medium">{review.user.name}</p><span className="text-[11px] text-muted">{dateLabel(review.createdAt)}</span></div>
            <div className="mt-2"><Rating rating={review.rating} /></div>
            {review.title && <p className="mt-3 text-sm font-medium">{review.title}</p>}
            <p className="mt-2 text-sm leading-7 text-muted">{review.body}</p>
          </div>
        )) : <p className="text-sm text-muted">No reviews yet. Be the first to share your experience.</p>}
      </div>
      <form onSubmit={submit} className="mt-8 border border-ink-line bg-ink-card p-6">
        <p className="eyebrow">Write a review</p>
        <div className="mt-4 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} type="button" onClick={() => setRating(value)} aria-label={`${value} stars`} className="p-1">
              <Star className={cn('h-5 w-5', value <= rating ? 'fill-gold text-gold' : 'text-muted/40')} />
            </button>
          ))}
        </div>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (optional)" className="input mt-4" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} required minLength={10} rows={4} placeholder="Share your experience with this product" className="input mt-3" />
        <button disabled={busy} className="btn-gold mt-4">{busy ? 'Submitting…' : 'Submit review'}</button>
        <p className="mt-3 text-[11px] text-muted">Reviews are moderated before publication.</p>
      </form>
    </section>
  );
}

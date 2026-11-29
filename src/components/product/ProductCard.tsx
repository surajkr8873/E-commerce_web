'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { ProductCardData } from '@/types';
import { Price } from '../ui/Price';
import { Rating } from '../ui/Rating';
import { useCart, useToast } from '../providers/AppProviders';

const FALLBACK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="%23151515"/><text x="50%" y="50%" fill="%23D6B46A" font-size="42" font-family="serif" text-anchor="middle" dominant-baseline="middle">VELMAX</text></svg>';

export function ProductCard({ product, priority = false }: { product: ProductCardData; priority?: boolean }) {
  const { add, loading } = useCart();
  const { toast } = useToast();
  const [src, setSrc] = useState(product.image || FALLBACK);
  const [saved, setSaved] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);

  async function toggleWishlist() {
    setWishBusy(true);
    try {
      const response = await fetch('/api/wishlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: product.id }),
      });
      const data = (await response.json()) as { saved?: boolean; error?: string };
      if (response.ok) {
        setSaved(Boolean(data.saved));
        toast(data.saved ? 'Saved to wishlist' : 'Removed from wishlist');
      } else {
        toast(data.error ?? 'Please sign in to save items', 'error');
      }
    } catch {
      toast('Please try again', 'error');
    } finally {
      setWishBusy(false);
    }
  }

  return (
    <article className="product-card group">
      <div className="relative aspect-square overflow-hidden bg-ink-soft">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={src}
            alt={`${product.name} — ${product.brand}`}
            fill
            priority={priority}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setSrc(FALLBACK)}
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.isNewArrival && <span className="bg-gold px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-ink">New</span>}
          {product.isBestSeller && <span className="bg-ink/85 px-2 py-1 text-[9px] font-semibold uppercase tracking-wider text-white">Bestseller</span>}
        </div>
        <button
          onClick={toggleWishlist}
          disabled={wishBusy}
          aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
          className={cn('absolute right-3 top-3 flex h-9 w-9 items-center justify-center bg-ink/85 backdrop-blur transition-colors hover:text-gold', saved ? 'text-gold' : 'text-white')}
        >
          <Heart className={cn('h-4 w-4', saved && 'fill-current')} />
        </button>
        <button
          onClick={() => void add(product.id, 1)}
          disabled={loading || product.stock < 1}
          className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-center gap-2 bg-gold py-3.5 text-[10px] font-semibold uppercase tracking-luxe text-ink transition-transform duration-300 group-hover:translate-y-0 disabled:bg-ink-line disabled:text-muted"
        >
          <ShoppingBag className="h-4 w-4" /> {product.stock > 0 ? 'Add to bag' : 'Out of stock'}
        </button>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[10px] uppercase tracking-luxe text-muted">{product.brand.name} · {product.category.name}</p>
        <Link href={`/product/${product.slug}`} className="mt-2 line-clamp-2 font-display text-xl leading-tight text-white transition-colors hover:text-gold">{product.name}</Link>
        <div className="mt-2"><Rating rating={product.rating} count={product.reviewCount} /></div>
        <div className="mt-4 border-t border-ink-line pt-4"><Price price={product.price} discountPrice={product.discountPrice} /></div>
      </div>
    </article>
  );
}

export function ProductGrid({ products, priorityFirst = false }: { products: ProductCardData[]; priorityFirst?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product, index) => <ProductCard key={product.id} product={product} priority={priorityFirst && index < 4} />)}
    </div>
  );
}

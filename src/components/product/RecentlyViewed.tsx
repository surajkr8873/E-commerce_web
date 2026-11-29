'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { ProductCardData } from '@/types';
import { formatPrice } from '@/lib/utils';
import { SectionHeading } from '../ui/SectionHeading';

const KEY = 'velmax:recently-viewed';

export function RecentlyViewed({ currentSlug }: { currentSlug: string }) {
  const [products, setProducts] = useState<ProductCardData[]>([]);

  useEffect(() => {
    let ids: string[] = [];
    try { ids = JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]; } catch { ids = []; }
    const saved = ids.filter((id) => id !== currentSlug);
    if (saved.length) {
      void fetch(`/api/products/recent?ids=${saved.slice(0, 4).join(',')}`)
        .then((r) => r.json())
        .then((data: { products?: ProductCardData[] }) => setProducts(data.products ?? []))
        .catch(() => undefined);
    }
    localStorage.setItem(KEY, JSON.stringify([currentSlug, ...saved].slice(0, 8)));
  }, [currentSlug]);

  if (!products.length) return null;
  return (
    <section className="container-velmax py-20">
      <SectionHeading eyebrow="Pick up where you left off" title="Recently Viewed" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map((product) => (
          <Link key={product.id} href={`/product/${product.slug}`} className="group flex items-center gap-4 border border-ink-line bg-ink-card p-3 transition-colors hover:border-gold/40">
            <div className="relative h-16 w-16 shrink-0 bg-ink-soft">
              <Image src={product.image} alt={product.name} fill sizes="64px" className="object-cover" />
            </div>
            <div className="min-w-0"><p className="truncate text-xs text-white group-hover:text-gold">{product.name}</p><p className="mt-1 text-xs text-muted">{formatPrice(product.discountPrice ?? product.price)}</p></div>
          </Link>
        ))}
      </div>
    </section>
  );
}

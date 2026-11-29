'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { cn } from '@/lib/utils';

const FALLBACK = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><rect width="900" height="900" fill="%23151515"/><text x="50%" y="50%" fill="%23D6B46A" font-size="64" font-family="serif" text-anchor="middle" dominant-baseline="middle">VELMAX</text></svg>';

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const list = images.length ? images : [FALLBACK];
  const src = failed[active] ? FALLBACK : list[active];

  return (
    <div className="space-y-4">
      <div
        className="group relative aspect-square overflow-hidden border border-ink-line bg-ink-soft"
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setOrigin(`${((event.clientX - rect.left) / rect.width) * 100}% ${((event.clientY - rect.top) / rect.height) * 100}%`);
        }}
      >
        <Image
          src={src}
          alt={`${name} — product image ${active + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover transition-transform duration-300"
          style={{ transform: zoomed ? 'scale(1.7)' : 'scale(1)', transformOrigin: origin }}
          onError={() => setFailed((current) => ({ ...current, [active]: true }))}
        />
        <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 bg-ink/80 px-3 py-2 text-[10px] uppercase tracking-luxe text-muted">
          <ZoomIn className="h-3.5 w-3.5" /> Hover to zoom
        </span>
      </div>
      {list.length > 1 && (
        <div className="flex gap-3 overflow-x-auto no-scrollbar">
          {list.map((image, index) => (
            <button
              key={`${image}-${index}`}
              onClick={() => { setActive(index); setZoomed(false); }}
              aria-label={`View image ${index + 1}`}
              className={cn('relative h-20 w-20 shrink-0 overflow-hidden border transition-colors', active === index ? 'border-gold' : 'border-ink-line hover:border-muted')}
            >
              <Image src={failed[index] ? FALLBACK : image} alt="" fill sizes="80px" className="object-cover" onError={() => setFailed((current) => ({ ...current, [index]: true }))} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

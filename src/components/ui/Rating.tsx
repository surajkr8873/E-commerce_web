import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Stars({ rating, size = 12 }: { rating: number; size?: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((index) => (
        <Star
          key={index}
          style={{ width: size, height: size }}
          className={cn(index <= Math.round(rating) ? 'fill-gold text-gold' : 'text-muted/40')}
        />
      ))}
    </span>
  );
}

export function Rating({ rating, count }: { rating: number; count?: number }) {
  return (
    <span className="flex items-center gap-2">
      <Stars rating={rating} />
      <span className="text-[11px] text-muted">{rating.toFixed(1)}{count !== undefined ? ` (${count})` : ''}</span>
    </span>
  );
}

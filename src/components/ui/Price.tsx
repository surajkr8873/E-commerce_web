import { cn, discountPercent, formatPrice } from '@/lib/utils';

export function Price({ price, discountPrice, size = 'md', className }: { price: number; discountPrice?: number | null; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const off = discountPercent(price, discountPrice);
  const sizeClass = size === 'lg' ? 'text-3xl' : size === 'sm' ? 'text-sm' : 'text-lg';
  return (
    <div className={cn('flex flex-wrap items-baseline gap-2', className)}>
      <span className={cn('font-medium text-white', sizeClass)}>{formatPrice(discountPrice && off ? discountPrice : price)}</span>
      {off > 0 && (
        <>
          <span className="text-xs text-muted line-through">{formatPrice(price)}</span>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-gold">{off}% off</span>
        </>
      )}
    </div>
  );
}

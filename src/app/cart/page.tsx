'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Loader2, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type { CartTotals } from '@/types';
import { formatPrice } from '@/lib/utils';
import { EmptyState } from '@/components/ui/EmptyState';
import { useCart, useToast } from '@/components/providers/AppProviders';

export default function CartPage() {
  const [cart, setCart] = useState<CartTotals | null>(null);
  const [loading, setLoading] = useState(true);
  const [coupon, setCoupon] = useState('');
  const [busy, setBusy] = useState(false);
  const { setCount } = useCart();
  const { toast } = useToast();

  const load = useCallback(async () => {
    try {
      const response = await fetch('/api/cart', { cache: 'no-store' });
      if (response.ok) {
        const data = (await response.json()) as { cart: CartTotals };
        setCart(data.cart);
        setCount(data.cart.itemCount);
      }
    } catch { toast('Could not load your bag', 'error'); }
    finally { setLoading(false); }
  }, [setCount, toast]);

  useEffect(() => { void load(); }, [load]);

  async function update(productId: string, quantity: number) {
    setBusy(true);
    const response = await fetch(`/api/cart/${productId}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quantity }),
    });
    if (response.ok) { const data = (await response.json()) as { cart: CartTotals }; setCart(data.cart); setCount(data.cart.itemCount); }
    else { const data = (await response.json()) as { error?: string }; toast(data.error ?? 'Could not update', 'error'); }
    setBusy(false);
  }

  async function remove(productId: string) {
    const response = await fetch(`/api/cart/${productId}`, { method: 'DELETE' });
    if (response.ok) { const data = (await response.json()) as { cart: CartTotals }; setCart(data.cart); setCount(data.cart.itemCount); toast('Removed from bag'); }
  }

  async function applyCoupon(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const response = await fetch('/api/cart/coupon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: coupon }) });
    const data = (await response.json()) as { cart?: CartTotals; error?: string };
    if (response.ok && data.cart) { setCart(data.cart); toast('Coupon applied'); setCoupon(''); }
    else toast(data.error ?? 'Invalid coupon', 'error');
    setBusy(false);
  }

  if (loading) return <div className="container-velmax py-20"><div className="h-10 w-56 skeleton" /><div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]"><div className="space-y-4">{[1, 2].map((i) => <div key={i} className="h-36 skeleton" />)}</div><div className="h-72 skeleton" /></div></div>;

  if (!cart?.lines.length) {
    return <div className="container-velmax py-16"><EmptyState icon={<ShoppingBag className="h-8 w-8" strokeWidth={1.2} />} title="Your bag is empty" description="Discover the collection and add something considered to your bag." action={{ label: 'Explore the collection', href: '/shop' }} /></div>;
  }

  return (
    <div className="container-velmax py-14">
      <p className="eyebrow">Your selection</p>
      <h1 className="mt-3 font-display text-5xl">Shopping Bag <span className="text-gold">({cart.itemCount})</span></h1>
      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="hidden grid-cols-[1fr_110px_120px_40px] gap-4 border-b border-ink-line pb-4 text-[10px] uppercase tracking-luxe text-muted md:grid">
            <span>Product</span><span>Quantity</span><span className="text-right">Total</span><span />
          </div>
          {cart.lines.map((line) => (
            <div key={line.id} className="grid grid-cols-1 gap-5 border-b border-ink-line py-6 md:grid-cols-[1fr_110px_120px_40px] md:items-center">
              <div className="flex gap-5">
                <Link href={`/product/${line.product.slug}`} className="relative h-24 w-24 shrink-0 bg-ink-card">
                  <Image src={line.product.image} alt={line.product.name} fill sizes="96px" className="object-cover" />
                </Link>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-luxe text-muted">{line.product.brand.name}</p>
                  <Link href={`/product/${line.product.slug}`} className="mt-1 block font-display text-lg leading-tight hover:text-gold">{line.product.name}</Link>
                  {line.variant && <p className="mt-1 text-xs text-muted">{line.variant}</p>}
                  <p className="mt-2 text-sm text-gold">{formatPrice(line.unitPrice)}</p>
                  <button onClick={() => void remove(line.product.id)} className="mt-2 flex items-center gap-1 text-[10px] uppercase tracking-luxe text-muted hover:text-red-400 md:hidden"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                </div>
              </div>
              <div className="flex items-center border border-ink-line w-fit">
                <button disabled={busy} onClick={() => void update(line.product.id, line.quantity - 1)} aria-label="Decrease" className="p-2.5 text-muted hover:text-white"><Minus className="h-3 w-3" /></button>
                <span className="w-8 text-center text-sm">{line.quantity}</span>
                <button disabled={busy} onClick={() => void update(line.product.id, line.quantity + 1)} aria-label="Increase" className="p-2.5 text-muted hover:text-white"><Plus className="h-3 w-3" /></button>
              </div>
              <p className="text-right text-sm font-medium">{formatPrice(line.lineTotal)}</p>
              <button onClick={() => void remove(line.product.id)} aria-label="Remove item" className="hidden text-muted hover:text-red-400 md:block"><X className="h-4 w-4" /></button>
            </div>
          ))}
          <Link href="/shop" className="link-gold mt-8">Continue shopping <ArrowRight className="h-3.5 w-3.5" /></Link>
        </div>

        <aside className="h-fit border border-ink-line bg-ink-card p-7">
          <p className="eyebrow">Order summary</p>
          <form onSubmit={applyCoupon} className="mt-6 flex gap-2">
            <div className="relative flex-1"><Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Coupon code" className="input !py-3 !pl-10 text-xs uppercase" /></div>
            <button disabled={busy} className="btn-dark !px-4 !py-3">Apply</button>
          </form>
          {cart.couponMessage && <p className="mt-2 text-xs text-red-400">{cart.couponMessage}</p>}
          {cart.couponCode && !cart.couponMessage && (
            <div className="mt-3 flex items-center justify-between border border-gold/30 px-3 py-2 text-xs"><span className="text-gold">{cart.couponCode}</span><button onClick={async () => { await fetch('/api/cart/coupon', { method: 'DELETE' }); void load(); }} className="text-muted hover:text-white"><X className="h-3.5 w-3.5" /></button></div>
          )}
          <dl className="mt-8 space-y-4 border-t border-ink-line pt-6 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="text-gold">− {formatPrice(cart.discount)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{cart.shipping === 0 ? 'Complimentary' : formatPrice(cart.shipping)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Tax (18%)</dt><dd>{formatPrice(cart.tax)}</dd></div>
            <div className="flex justify-between border-t border-ink-line pt-5 text-lg"><dt>Total</dt><dd className="font-medium text-gold">{formatPrice(cart.total)}</dd></div>
          </dl>
          <Link href="/checkout" className="btn-gold mt-8 w-full">Secure checkout <ArrowRight className="h-4 w-4" /></Link>
          <p className="mt-4 text-center text-[11px] text-muted">Taxes and shipping calculated at checkout.</p>
        </aside>
      </div>
    </div>
  );
}

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, CreditCard, Landmark, Loader2, Lock, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { CartTotals } from '@/types';
import { cn, formatPrice } from '@/lib/utils';
import { EmptyState } from '@/components/ui/EmptyState';
import { useToast } from '@/components/providers/AppProviders';

type Config = { payments: { razorpay: boolean; razorpayKeyId: string; stripe: boolean; cod: boolean } };
type Account = { user: { name: string; email: string; phone: string | null } };
type Method = 'RAZORPAY' | 'STRIPE' | 'COD';

const fields = [
  { name: 'fullName', label: 'Full name', placeholder: 'Aarav Sharma', span: 2 },
  { name: 'email', label: 'Email', placeholder: 'you@example.com', span: 2 },
  { name: 'phone', label: 'Phone', placeholder: '9876543210', span: 2 },
  { name: 'line1', label: 'Address line 1', placeholder: 'Flat / house number, street', span: 2 },
  { name: 'line2', label: 'Address line 2 (optional)', placeholder: 'Landmark, area', span: 2 },
  { name: 'city', label: 'City', placeholder: 'New Delhi', span: 1 },
  { name: 'state', label: 'State', placeholder: 'Delhi', span: 1 },
  { name: 'postalCode', label: 'PIN code', placeholder: '110001', span: 1 },
  { name: 'country', label: 'Country', placeholder: 'India', span: 1 },
] as const;

export default function CheckoutPage() {
  const { toast } = useToast();
  const [cart, setCart] = useState<CartTotals | null>(null);
  const [config, setConfig] = useState<Config | null>(null);
  const [method, setMethod] = useState<Method>('RAZORPAY');
  const [form, setForm] = useState<Record<string, string>>({ country: 'India' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState<{ orderNumber: string; id: string; total: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void Promise.all([
      fetch('/api/cart', { cache: 'no-store' }).then((r) => r.json()) as Promise<{ cart: CartTotals }>,
      fetch('/api/config').then((r) => r.json()) as Promise<Config>,
      fetch('/api/account').then((r) => r.json()) as Promise<Account>,
    ]).then(([cartData, configData, account]) => {
      setCart(cartData.cart);
      setConfig(configData);
      setForm((current) => ({
        ...current,
        fullName: account.user?.name ?? current.fullName,
        email: account.user?.email ?? current.email,
        phone: account.user?.phone ?? current.phone,
      }));
      setMethod(configData.payments.razorpay ? 'RAZORPAY' : configData.payments.cod ? 'COD' : 'STRIPE');
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container-velmax py-20"><div className="h-12 w-64 skeleton" /><div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px]"><div className="h-[600px] skeleton" /><div className="h-96 skeleton" /></div></div>;

  if (completed) {
    return (
      <div className="container-velmax max-w-3xl py-24 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-gold" strokeWidth={1.2} />
        <p className="eyebrow mt-8">Order received</p>
        <h1 className="mt-4 font-display text-5xl">Thank you, {form.fullName?.split(' ')[0] ?? 'friend'}.</h1>
        <p className="mt-5 text-sm leading-8 text-muted">Your order <span className="font-semibold text-gold">{completed.orderNumber}</span> for {formatPrice(completed.total)} has been placed. We will keep you updated at every step.</p>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link href={`/account/orders/${completed.id}`} className="btn-gold">View order <ArrowRight className="h-4 w-4" /></Link>
          <Link href="/shop" className="btn-outline">Continue shopping</Link>
        </div>
      </div>
    );
  }

  if (!cart?.lines.length) {
    return <div className="container-velmax py-16"><EmptyState icon={<Lock className="h-8 w-8" strokeWidth={1.2} />} title="Your bag is empty" description="Add a product before proceeding to checkout." action={{ label: 'Shop the collection', href: '/shop' }} /></div>;
  }

  function update(name: string, value: string) {
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function placeOrder(event: React.FormEvent) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, paymentMethod: method }),
      });
      const data = (await response.json()) as {
        error?: string;
        order?: { id: string; orderNumber: string; total: number; providerOrderId?: string };
        razorpayKeyId?: string;
        checkoutUrl?: string;
      };
      if (!response.ok || !data.order) {
        setError(data.error ?? 'We could not place your order. Please try again.');
        return;
      }
      if (method === 'STRIPE' && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      if (method === 'RAZORPAY') {
        await openRazorpay(data.order, data.razorpayKeyId ?? '');
        return;
      }
      setCompleted({ orderNumber: data.order.orderNumber, id: data.order.id, total: data.order.total });
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function openRazorpay(order: { id: string; orderNumber: string; total: number; providerOrderId?: string }, keyId: string) {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    document.body.appendChild(script);
    await new Promise<void>((resolve, reject) => { script.onload = () => resolve(); script.onerror = () => reject(new Error('Payment script failed to load')); });

    const razorpayWindow = window as unknown as { Razorpay: new (options: Record<string, unknown>) => { open: () => void } };
    const instance = new razorpayWindow.Razorpay({
      key: keyId,
      amount: Math.round(order.total * 100),
      currency: 'INR',
      name: 'VELMAX',
      description: `Order ${order.orderNumber}`,
      order_id: order.providerOrderId,
      theme: { color: '#D6B46A' },
      handler: async (payment: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
        const verification = await fetch('/api/payments/razorpay/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            razorpayOrderId: payment.razorpay_order_id,
            razorpayPaymentId: payment.razorpay_payment_id,
            razorpaySignature: payment.razorpay_signature,
          }),
        });
        const result = (await verification.json()) as { error?: string };
        if (!verification.ok) { toast(result.error ?? 'Payment verification failed', 'error'); setError(result.error ?? 'Payment verification failed'); return; }
        toast('Payment verified');
        setCompleted({ orderNumber: order.orderNumber, id: order.id, total: order.total });
      },
    });
    instance.open();
  }

  const methods: { value: Method; label: string; description: string; icon: typeof CreditCard; available: boolean }[] = [
    { value: 'RAZORPAY', label: 'Razorpay', description: 'Cards, UPI & net banking', icon: CreditCard, available: Boolean(config?.payments.razorpay) },
    { value: 'STRIPE', label: 'Stripe', description: 'International cards', icon: Wallet, available: Boolean(config?.payments.stripe) },
    { value: 'COD', label: 'Cash on Delivery', description: 'Pay when your order arrives', icon: Landmark, available: Boolean(config?.payments.cod) },
  ];

  return (
    <div className="container-velmax py-14">
      <p className="eyebrow">Final step</p>
      <h1 className="mt-3 font-display text-5xl">Checkout</h1>
      <form onSubmit={placeOrder} className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section>
            <div className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center bg-gold text-xs font-bold text-ink">1</span><h2 className="font-display text-2xl">Delivery details</h2></div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.name} className={field.span === 2 ? 'sm:col-span-2' : ''}>
                  <label htmlFor={field.name} className="label">{field.label}</label>
                  <input
                    id={field.name}
                    required={field.name !== 'line2'}
                    type={field.name === 'email' ? 'email' : field.name === 'phone' || field.name === 'postalCode' ? 'tel' : 'text'}
                    value={form[field.name] ?? ''}
                    onChange={(event) => update(field.name, event.target.value)}
                    placeholder={field.placeholder}
                    className="input"
                  />
                </div>
              ))}
            </div>
          </section>

          <section>
            <div className="flex items-center gap-3"><span className="flex h-7 w-7 items-center justify-center bg-gold text-xs font-bold text-ink">2</span><h2 className="font-display text-2xl">Payment method</h2></div>
            <div className="mt-6 space-y-3">
              {methods.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  disabled={!option.available}
                  onClick={() => setMethod(option.value)}
                  className={cn('flex w-full items-center gap-4 border p-5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-40', method === option.value ? 'border-gold bg-gold/5' : 'border-ink-line hover:border-muted')}
                >
                  <option.icon className={cn('h-5 w-5', method === option.value ? 'text-gold' : 'text-muted')} />
                  <span className="flex-1"><span className="block text-sm text-white">{option.label}</span><span className="mt-0.5 block text-[11px] text-muted">{option.available ? option.description : 'Not configured on this store'}</span></span>
                  <span className={cn('h-4 w-4 rounded-full border', method === option.value ? 'border-4 border-gold' : 'border-muted/50')} />
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="h-fit border border-ink-line bg-ink-card p-7">
          <p className="eyebrow">Your order</p>
          <div className="mt-6 max-h-72 space-y-4 overflow-y-auto pr-1">
            {cart.lines.map((line) => (
              <div key={line.id} className="flex items-center gap-3">
                <div className="relative h-14 w-14 shrink-0 bg-ink-soft"><Image src={line.product.image} alt={line.product.name} fill sizes="56px" className="object-cover" /><span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-ink">{line.quantity}</span></div>
                <div className="min-w-0 flex-1"><p className="truncate text-xs text-white">{line.product.name}</p><p className="mt-0.5 text-[11px] text-muted">{line.product.brand.name}</p></div>
                <span className="text-xs">{formatPrice(line.lineTotal)}</span>
              </div>
            ))}
          </div>
          <dl className="mt-7 space-y-3 border-t border-ink-line pt-6 text-sm">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(cart.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="text-gold">− {formatPrice(cart.discount)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{cart.shipping === 0 ? 'Complimentary' : formatPrice(cart.shipping)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Tax</dt><dd>{formatPrice(cart.tax)}</dd></div>
            <div className="flex justify-between border-t border-ink-line pt-4 text-lg"><dt>Total payable</dt><dd className="text-gold">{formatPrice(cart.total)}</dd></div>
          </dl>
          {error && <p className="mt-4 border border-red-500/30 bg-red-500/5 px-3 py-2 text-xs text-red-300">{error}</p>}
          <button type="submit" disabled={busy} className="btn-gold mt-6 w-full">
            {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Processing…</> : <>Pay {formatPrice(cart.total)} <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-muted"><Lock className="h-3.5 w-3.5" /> Encrypted · Verified gateway</p>
          <Link href="/cart" className="link-gold mt-5 block text-center">Return to bag</Link>
        </aside>
      </form>
    </div>
  );
}

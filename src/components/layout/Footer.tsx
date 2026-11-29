'use client';

import Link from 'next/link';
import { ArrowRight, Instagram, Send, Youtube } from 'lucide-react';
import { useState } from 'react';
import { SITE } from '@/lib/constants';
import { useToast } from '../providers/AppProviders';

const columns = [
  {
    title: 'Explore',
    links: [
      { label: 'Shop all', href: '/shop' },
      { label: 'New arrivals', href: '/new-arrivals' },
      { label: 'Best sellers', href: '/best-sellers' },
      { label: 'About VELMAX', href: '/about' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Contact us', href: '/contact' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Shipping policy', href: '/shipping' },
      { label: 'Returns & refunds', href: '/returns' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy policy', href: '/privacy' },
      { label: 'Terms & conditions', href: '/terms' },
      { label: 'My orders', href: '/account/orders' },
    ],
  },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function subscribe(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string };
      toast(data.message ?? 'Thanks for subscribing', response.ok ? 'success' : 'error');
      if (response.ok) setEmail('');
    } catch {
      toast('Please try again later', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="border-t border-ink-line bg-ink-soft">
      <div className="container-velmax grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Link href="/" className="font-display text-2xl tracking-[0.22em]">VELMAX</Link>
          <p className="mt-3 text-xs uppercase tracking-luxe text-gold">Technology. Refined.</p>
          <p className="mt-5 max-w-xs text-sm leading-7 text-muted">
            A considered collection of premium electronics, selected for the way you live, work and create.
          </p>
          <form onSubmit={subscribe} className="mt-6 flex max-w-sm items-center border-b border-ink-line pb-2 focus-within:border-gold">
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email for the occasional dispatch"
              className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-muted/50"
            />
            <button type="submit" disabled={busy} aria-label="Subscribe" className="text-gold disabled:opacity-50"><Send className="h-4 w-4" /></button>
          </form>
        </div>
        {columns.map((column) => (
          <div key={column.title}>
            <p className="eyebrow mb-5">{column.title}</p>
            <ul className="space-y-3">
              {column.links.map((link) => (
                <li key={link.href}><Link href={link.href} className="text-sm text-muted transition-colors hover:text-white">{link.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-ink-line">
        <div className="container-velmax flex flex-col gap-3 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} VELMAX. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <span>{SITE.email}</span>
            <a href="https://instagram.com" aria-label="Instagram" className="hover:text-gold"><Instagram className="h-4 w-4" /></a>
            <a href="https://youtube.com" aria-label="YouTube" className="hover:text-gold"><Youtube className="h-4 w-4" /></a>
            <Link href="/shop" className="flex items-center gap-1 hover:text-gold">Discover <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

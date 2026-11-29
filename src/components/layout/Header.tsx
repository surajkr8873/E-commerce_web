'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Heart, LogOut, Menu, Search, Shield, ShoppingBag, User, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useCart, useToast } from '../providers/AppProviders';
import type { SafeUser } from '@/lib/auth';

type Category = { name: string; slug: string };
type Suggestion = { name: string; slug: string; image: string; price: number; brand: string; category: string };

const nav = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/shop' },
  { label: 'New Arrivals', href: '/new-arrivals' },
  { label: 'Best Sellers', href: '/best-sellers' },
  { label: 'About', href: '/about' },
];

export function Header({ categories, user }: { categories: Category[]; user: SafeUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const { toast } = useToast();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [history, setHistory] = useState<{ id: string; query: string }[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setCategoriesOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();
    void fetch('/api/search/history')
      .then((r) => r.json())
      .then((data: { history?: { id: string; query: string }[] }) => setHistory(data.history ?? []))
      .catch(() => undefined);
  }, [searchOpen]);

  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      void fetch(`/api/products/suggest?q=${encodeURIComponent(query)}`)
        .then((r) => r.json())
        .then((data: { suggestions?: Suggestion[] }) => setSuggestions(data.suggestions ?? []))
        .catch(() => undefined);
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  const submitSearch = useCallback(
    (value: string) => {
      const q = value.trim();
      if (!q) return;
      void fetch('/api/search/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q }),
      }).catch(() => undefined);
      setSearchOpen(false);
      router.push(`/search?q=${encodeURIComponent(q)}`);
    },
    [router],
  );

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    toast('Signed out securely');
    router.push('/');
    router.refresh();
  }

  return (
    <>
      <div className="border-b border-ink-line bg-ink text-center py-2 text-[10px] uppercase tracking-luxe text-muted">
        Complimentary shipping over ₹49,999 <span className="mx-2 text-gold/50">·</span> Concierge support for every order
      </div>
      <header className="sticky top-0 z-50 border-b border-ink-line bg-ink/95 backdrop-blur-xl">
        <div className="container-velmax flex h-[76px] items-center justify-between gap-6">
          <button className="text-white lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" />
          </button>

          <Link href="/" className="group flex items-center gap-2" aria-label="VELMAX home">
            <span className="font-display text-[26px] tracking-[0.22em] text-white transition-colors group-hover:text-gold">VELMAX</span>
            <span className="mt-1 h-1 w-1 rounded-full bg-gold" />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-gold',
                  pathname === item.href ? 'text-gold' : 'text-muted',
                )}
              >
                {item.label}
              </Link>
            ))}
            <div className="relative" onMouseLeave={() => setCategoriesOpen(false)}>
              <button
                onMouseEnter={() => setCategoriesOpen(true)}
                onClick={() => setCategoriesOpen((open) => !open)}
                className={cn('flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors hover:text-gold', pathname.startsWith('/shop') ? 'text-gold' : 'text-muted')}
              >
                Categories <ChevronDown className={cn('h-3 w-3 transition-transform', categoriesOpen && 'rotate-180')} />
              </button>
              <AnimatePresence>
                {categoriesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute left-1/2 top-9 w-[280px] -translate-x-1/2 border border-ink-line bg-ink-elevate p-3 shadow-card"
                  >
                    {categories.map((category) => (
                      <Link
                        key={category.slug}
                        href={`/shop/${category.slug}`}
                        className="flex items-center justify-between px-3 py-2.5 text-sm text-muted transition-colors hover:bg-white/5 hover:text-white"
                      >
                        {category.name} <span className="text-gold/50">↗</span>
                      </Link>
                    ))}
                    <Link href="/shop" className="mt-1 block border-t border-ink-line px-3 pt-3 text-[11px] uppercase tracking-luxe text-gold">
                      View all products
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button aria-label="Search" onClick={() => setSearchOpen(true)} className="p-2.5 text-white transition-colors hover:text-gold">
              <Search className="h-[18px] w-[18px]" />
            </button>
            <Link href="/wishlist" aria-label="Wishlist" className="hidden p-2.5 text-white transition-colors hover:text-gold sm:block">
              <Heart className="h-[18px] w-[18px]" />
            </Link>
            <div className="relative hidden sm:block" onMouseLeave={() => setAccountOpen(false)}>
              <button
                aria-label="Account"
                onMouseEnter={() => setAccountOpen(true)}
                onClick={() => setAccountOpen((open) => !open)}
                className="p-2.5 text-white transition-colors hover:text-gold"
              >
                <User className="h-[18px] w-[18px]" />
              </button>
              <AnimatePresence>
                {accountOpen && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="absolute right-0 top-10 w-56 border border-ink-line bg-ink-elevate p-2 shadow-card">
                    {user ? (
                      <>
                        <div className="border-b border-ink-line px-3 py-2.5">
                          <p className="truncate text-sm text-white">{user.name}</p>
                          <p className="truncate text-xs text-muted">{user.email}</p>
                        </div>
                        <Link href="/account" className="block px-3 py-2.5 text-sm text-muted hover:bg-white/5 hover:text-white">My profile</Link>
                        <Link href="/account/orders" className="block px-3 py-2.5 text-sm text-muted hover:bg-white/5 hover:text-white">My orders</Link>
                        {user.role === 'ADMIN' && (
                          <Link href="/admin" className="flex items-center gap-2 px-3 py-2.5 text-sm text-gold hover:bg-white/5"><Shield className="h-3.5 w-3.5" /> Admin dashboard</Link>
                        )}
                        <button onClick={logout} className="flex w-full items-center gap-2 border-t border-ink-line px-3 py-2.5 text-left text-sm text-muted hover:text-white"><LogOut className="h-3.5 w-3.5" /> Sign out</button>
                      </>
                    ) : (
                      <>
                        <Link href="/auth/login" className="block px-3 py-2.5 text-sm text-white hover:bg-white/5">Sign in</Link>
                        <Link href="/auth/signup" className="block px-3 py-2.5 text-sm text-gold hover:bg-white/5">Create account</Link>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Link href="/cart" aria-label={`Shopping bag with ${count} items`} className="relative p-2.5 text-white transition-colors hover:text-gold">
              <ShoppingBag className="h-[18px] w-[18px]" />
              {count > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-ink">
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-ink/98 backdrop-blur-xl">
            <div className="container-velmax py-10">
              <div className="flex items-center justify-between">
                <span className="eyebrow">Search VELMAX</span>
                <button aria-label="Close search" onClick={() => setSearchOpen(false)} className="p-2 text-muted hover:text-white"><X className="h-5 w-5" /></button>
              </div>
              <form onSubmit={(event) => { event.preventDefault(); submitSearch(query); }} className="mt-8 flex items-center gap-4 border-b border-gold/40 pb-4">
                <Search className="h-6 w-6 shrink-0 text-gold" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="iPhone, MacBook, Sony headphones…"
                  className="w-full bg-transparent font-display text-2xl text-white outline-none placeholder:text-muted/40 sm:text-4xl"
                />
                {query && <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className="text-muted hover:text-white"><X className="h-5 w-5" /></button>}
              </form>
              <div className="mt-8 grid gap-10 sm:grid-cols-2">
                <div>
                  <p className="eyebrow mb-4">{suggestions.length ? 'Live suggestions' : 'Popular searches'}</p>
                  <div className="space-y-1">
                    {suggestions.length ? (
                      suggestions.map((item) => (
                        <Link key={item.slug} href={`/product/${item.slug}`} onClick={() => setSearchOpen(false)} className="flex items-center gap-4 border-b border-ink-line py-3 hover:text-gold">
                          <div className="h-12 w-12 shrink-0 bg-ink-card p-1">{item.image && <img src={item.image} alt="" className="h-full w-full object-cover" />}</div>
                          <div className="min-w-0 flex-1"><p className="truncate text-sm text-white">{item.name}</p><p className="text-xs text-muted">{item.brand} · {item.category}</p></div>
                          <span className="text-sm text-gold">₹{item.price.toLocaleString('en-IN')}</span>
                        </Link>
                      ))
                    ) : (
                      ['iPhone', 'MacBook', 'Sony headphones', 'Smartwatch', 'Gaming mouse'].map((term) => (
                        <button key={term} onClick={() => setQuery(term)} className="block py-2 text-left text-sm text-muted hover:text-gold">{term}</button>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <p className="eyebrow">Recent searches</p>
                    {history.length > 0 && (
                      <button
                        onClick={async () => { await fetch('/api/search/history', { method: 'DELETE' }); setHistory([]); }}
                        className="text-[10px] uppercase tracking-luxe text-muted hover:text-gold"
                      >Clear</button>
                    )}
                  </div>
                  {history.length ? history.map((item) => (
                    <button key={item.id} onClick={() => submitSearch(item.query)} className="block border-b border-ink-line py-2.5 text-left text-sm text-muted hover:text-white">{item.query}</button>
                  )) : <p className="text-sm text-muted/60">Your recent searches will appear here.</p>}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile navigation */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] bg-ink/98 p-6 lg:hidden">
            <div className="flex items-center justify-between">
              <span className="font-display text-2xl tracking-[0.2em]">VELMAX</span>
              <button aria-label="Close menu" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <nav className="mt-10 space-y-1">
              {nav.map((item) => <Link key={item.href} href={item.href} className="block border-b border-ink-line py-4 text-lg">{item.label}</Link>)}
              <p className="eyebrow mt-8 mb-2">Categories</p>
              {categories.map((category) => <Link key={category.slug} href={`/shop/${category.slug}`} className="block py-2.5 text-sm text-muted">{category.name}</Link>)}
              <div className="mt-8 flex gap-3">
                <Link href="/wishlist" className="btn-outline flex-1"><Heart className="h-4 w-4" /> Wishlist</Link>
                <Link href={user ? '/account' : '/auth/login'} className="btn-gold flex-1"><User className="h-4 w-4" /> {user ? 'Account' : 'Sign in'}</Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

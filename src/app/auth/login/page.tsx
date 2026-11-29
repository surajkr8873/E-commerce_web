'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Suspense, useState } from 'react';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import { AuthLink, AuthShell } from '@/components/auth/AuthShell';
import { useToast } from '@/components/providers/AppProviders';
import { safeNextPath } from '@/lib/utils';

function LoginForm({ redirect }: { redirect?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, remember, redirect }),
      });
      const data = (await response.json()) as { error?: string; redirect?: string };
      if (!response.ok) { setError(data.error ?? 'Sign in failed'); return; }
      toast('Welcome back');
      router.push(safeNextPath(data.redirect));
      router.refresh();
    } catch { setError('Network error. Please try again.'); }
    finally { setBusy(false); }
  }

  return (
    <form onSubmit={submit}>
      <div><label htmlFor="email" className="label">Email address</label><input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" placeholder="you@example.com" /></div>
      <div className="mt-5"><label htmlFor="password" className="label">Password</label><div className="relative"><input id="password" type={show ? 'text' : 'password'} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className="input !pr-12" placeholder="Your password" /><button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white">{show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div></div>
      <div className="mt-5 flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-[#D6B46A]" /> Remember this session</label>
        <Link href="/auth/forgot-password" className="text-xs text-gold hover:underline">Forgot password?</Link>
      </div>
      {error && <p className="mt-5 border border-red-500/30 bg-red-500/5 px-4 py-3 text-xs text-red-300">{error}</p>}
      <button disabled={busy} className="btn-gold mt-7 w-full">{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</> : 'Sign in'}</button>
      <div className="mt-7 flex items-center gap-4 text-[11px] text-muted"><span className="h-px flex-1 bg-ink-line" /> New to VELMAX? <AuthLink href="/auth/signup">Create an account</AuthLink><span className="h-px flex-1 bg-ink-line" /></div>
    </form>
  );
}

export default function LoginPage({ searchParams }: { searchParams: { redirect?: string } }) {
  return (
    <AuthShell eyebrow="Welcome back" title="Sign in to VELMAX" description="Access your orders, saved pieces and a faster path to checkout." footer={<Link href="/" className="text-muted hover:text-white">← Return to the collection</Link>}>
      <Suspense fallback={<div className="h-96 skeleton" />}><LoginForm redirect={searchParams.redirect} /></Suspense>
    </AuthShell>
  );
}

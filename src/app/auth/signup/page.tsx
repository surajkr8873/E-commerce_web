'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { useToast } from '@/components/providers/AppProviders';

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '', acceptTerms: false });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [devToken, setDevToken] = useState('');
  const [done, setDone] = useState(false);

  function update(key: string, value: string | boolean) { setForm((current) => ({ ...current, [key]: value })); }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth/signup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = (await response.json()) as { error?: string; devVerificationToken?: string; message?: string };
      if (!response.ok) { setError(data.error ?? 'Could not create account'); return; }
      setDone(true);
      setDevToken(data.devVerificationToken ?? '');
      toast(data.message ?? 'Welcome to VELMAX');
    } catch { setError('Network error. Please try again.'); }
    finally { setBusy(false); }
  }

  if (done) {
    return (
      <AuthShell eyebrow="Welcome" title="Your account is ready" description={devToken ? 'Email delivery is not configured in this environment. Use the development verification link below to verify your account.' : 'Please check your inbox for a verification link, then explore the collection.'}>
        {devToken ? <Link href={`/auth/verify-email?token=${devToken}`} className="btn-gold w-full">Verify my email now</Link> : <Link href="/account" className="btn-gold w-full">Go to my account</Link>}
        <button onClick={() => router.push('/account')} className="btn-outline mt-3 w-full">Continue without verifying</button>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Join VELMAX" title="Create your account" description="A considered collection, saved favourites and orders you can follow in real time." footer={<>Already have an account? <Link href="/auth/login" className="text-gold hover:underline">Sign in</Link></>}>
      <form onSubmit={submit}>
        <div><label htmlFor="name" className="label">Full name</label><input id="name" required minLength={2} value={form.name} onChange={(e) => update('name', e.target.value)} className="input" placeholder="Aarav Sharma" /></div>
        <div className="mt-4"><label htmlFor="email" className="label">Email address</label><input id="email" type="email" required value={form.email} onChange={(e) => update('email', e.target.value)} className="input" placeholder="you@example.com" /></div>
        <div className="mt-4"><label htmlFor="phone" className="label">Phone number</label><input id="phone" type="tel" required value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input" placeholder="9876543210" /></div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div><label htmlFor="password" className="label">Password</label><input id="password" type="password" required minLength={8} value={form.password} onChange={(e) => update('password', e.target.value)} className="input" placeholder="Min. 8 characters" /></div>
          <div><label htmlFor="confirm" className="label">Confirm password</label><input id="confirm" type="password" required value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} className="input" placeholder="Repeat password" /></div>
        </div>
        <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-6 text-muted"><input type="checkbox" required checked={form.acceptTerms} onChange={(e) => update('acceptTerms', e.target.checked)} className="mt-1 accent-[#D6B46A]" /> I accept the <Link href="/terms" className="text-gold hover:underline">Terms & Conditions</Link> and <Link href="/privacy" className="text-gold hover:underline">Privacy Policy</Link>.</label>
        {error && <p className="mt-5 border border-red-500/30 bg-red-500/5 px-4 py-3 text-xs text-red-300">{error}</p>}
        <button disabled={busy} className="btn-gold mt-7 w-full">{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</> : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}

'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Suspense, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { useToast } from '@/components/providers/AppProviders';

function ResetForm({ token }: { token?: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) { setError(data.error ?? 'Could not reset your password'); return; }
      toast(data.message ?? 'Password updated');
      router.push('/auth/login');
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (!token) return <p className="border border-red-500/30 bg-red-500/5 px-4 py-3 text-sm text-red-300">This reset link is missing its token. Request a new one.</p>;

  return (
    <form onSubmit={submit}>
      <div><label htmlFor="password" className="label">New password</label><input id="password" type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} className="input" placeholder="Min. 8 characters" /></div>
      <div className="mt-4"><label htmlFor="confirm" className="label">Confirm new password</label><input id="confirm" type="password" required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="input" placeholder="Repeat new password" /></div>
      {error && <p className="mt-5 border border-red-500/30 bg-red-500/5 px-4 py-3 text-xs text-red-300">{error}</p>}
      <button disabled={busy} className="btn-gold mt-7 w-full">{busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Updating…</> : 'Update password'}</button>
    </form>
  );
}

export default function ResetPasswordPage({ searchParams }: { searchParams: { token?: string } }) {
  return (
    <AuthShell eyebrow="Secure recovery" title="Choose a new password" description="Use at least eight characters, including an uppercase letter, a lowercase letter and a number." footer={<Link href="/auth/login" className="text-gold hover:underline">← Back to sign in</Link>}>
      <Suspense fallback={<div className="h-72 skeleton" />}><ResetForm token={searchParams.token} /></Suspense>
    </AuthShell>
  );
}

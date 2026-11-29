'use client';

import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { AuthShell } from '@/components/auth/AuthShell';
import { useToast } from '@/components/providers/AppProviders';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [devToken, setDevToken] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string; devResetToken?: string };
      setMessage(data.message ?? 'If that email exists, a reset link has been sent.');
      setDevToken(data.devResetToken ?? '');
      toast(data.message ?? 'Reset link requested', response.ok ? 'success' : 'error');
    } catch {
      setMessage('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Reset your password"
      description="Enter the email linked to your VELMAX account. We will send you a secure, single-use reset link."
      footer={<Link href="/auth/login" className="text-gold hover:underline">← Back to sign in</Link>}
    >
      <form onSubmit={submit}>
        <label htmlFor="email" className="label">Email address</label>
        <input id="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="input" placeholder="you@example.com" />
        <button disabled={busy} className="btn-gold mt-6 w-full">
          {busy ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : 'Send reset link'}
        </button>
      </form>
      {message && <p className="mt-5 border border-ink-line bg-ink-card px-4 py-3 text-xs leading-6 text-muted">{message}</p>}
      {devToken && (
        <Link href={`/auth/reset-password?token=${devToken}`} className="btn-outline mt-3 w-full">
          Open development reset link
        </Link>
      )}
    </AuthShell>
  );
}

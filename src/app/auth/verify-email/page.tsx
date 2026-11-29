'use client';

import Link from 'next/link';
import { Suspense, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';

function Verify({ token }: { token?: string }) {
  const [state, setState] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Verifying your email…');

  useEffect(() => {
    if (!token) {
      setState('error');
      setMessage('This verification link is invalid.');
      return;
    }
    void fetch('/api/auth/verify-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    })
      .then(async (response) => {
        const data = (await response.json()) as { message?: string };
        setState(response.ok ? 'success' : 'error');
        setMessage(data.message ?? (response.ok ? 'Your email is verified.' : 'Could not verify this link.'));
      })
      .catch(() => { setState('error'); setMessage('Network error. Please try again.'); });
  }, [token]);

  return (
    <div className="text-center">
      {state === 'loading' ? <Loader2 className="mx-auto h-12 w-12 animate-spin text-gold" /> : state === 'success' ? <CheckCircle2 className="mx-auto h-12 w-12 text-gold" strokeWidth={1.2} /> : <XCircle className="mx-auto h-12 w-12 text-red-400" strokeWidth={1.2} />}
      <p className="mt-6 text-sm leading-7 text-muted">{message}</p>
      <Link href="/account" className="btn-gold mt-8 w-full">Go to my account</Link>
    </div>
  );
}

export default function VerifyEmailPage({ searchParams }: { searchParams: { token?: string } }) {
  return (
    <AuthShell eyebrow="One last step" title="Email verification" description="Verifying your address keeps your account secure and ensures you receive order updates." footer={<Link href="/auth/login" className="text-gold hover:underline">Sign in</Link>}>
      <Suspense fallback={<div className="h-64 skeleton" />}><Verify token={searchParams.token} /></Suspense>
    </AuthShell>
  );
}

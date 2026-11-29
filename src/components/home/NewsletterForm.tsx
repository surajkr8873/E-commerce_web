'use client';

import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../providers/AppProviders';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = (await response.json()) as { message?: string };
      toast(data.message ?? (response.ok ? 'Subscribed' : 'Please try again'), response.ok ? 'success' : 'error');
      if (response.ok) setEmail('');
    } catch {
      toast('Network error. Please try again.', 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="w-full">
      <label htmlFor="newsletter-email" className="label">Email address</label>
      <div className="flex items-center border-b border-ink-line pb-3 focus-within:border-gold">
        <input id="newsletter-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="w-full bg-transparent text-lg outline-none placeholder:text-muted/40" />
        <button type="submit" disabled={busy} className="btn-gold !px-5 !py-3" aria-label="Subscribe to newsletter">
          {busy ? 'Joining…' : 'Subscribe'} <ArrowRight className="h-4 w-4" />
        </button>
      </div>
      <p className="mt-3 text-[11px] text-muted">By subscribing you agree to our <a href="/privacy" className="text-gold hover:underline">privacy policy</a>.</p>
    </form>
  );
}

'use client';

import { Loader2, Send } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';

export function ContactForm() {
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { message?: string; error?: string };
      if (response.ok && data.message) { setSuccess(data.message); setForm({ name: '', email: '', subject: '', message: '' }); toast(data.message); }
      else { setError(data.error ?? data.message ?? 'Could not send your message'); toast(data.error ?? 'Could not send your message', 'error'); }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="border border-ink-line bg-ink-card p-8">
      <p className="eyebrow">Send a message</p>
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        {(['name', 'email', 'subject'] as const).map((field) => (
          <div key={field} className={field === 'subject' ? 'sm:col-span-2' : ''}>
            <label htmlFor={field} className="label">{field.charAt(0).toUpperCase() + field.slice(1)}</label>
            <input id={field} type={field === 'email' ? 'email' : 'text'} required value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} className="input" />
          </div>
        ))}
        <div className="sm:col-span-2">
          <label htmlFor="message" className="label">Message</label>
          <textarea id="message" required minLength={10} rows={6} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="input" placeholder="How can we help?" />
        </div>
      </div>
      {error && <p className="mt-5 border border-red-500/30 bg-red-500/5 px-4 py-3 text-xs text-red-300">{error}</p>}
      {success && <p className="mt-5 border border-gold/30 bg-gold/5 px-4 py-3 text-xs text-gold">{success}</p>}
      <button disabled={busy} className="btn-gold mt-7">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send message</button>
    </form>
  );
}

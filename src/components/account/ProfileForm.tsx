'use client';

import { Loader2, MapPin, Plus, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useToast } from '@/components/providers/AppProviders';
import { dateLabel } from '@/lib/utils';

type Address = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  createdAt: string | Date;
};

const emptyAddress = { fullName: '', phone: '', line1: '', line2: '', city: '', state: '', postalCode: '', country: 'India' };

export function ProfileForm({
  user,
  addresses: initialAddresses,
}: {
  user: { name: string; email: string; phone: string | null; emailVerified: Date | string | null; createdAt: string | Date };
  addresses: Address[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [profile, setProfile] = useState({ name: user.name, phone: user.phone ?? '' });
  const [addresses, setAddresses] = useState(initialAddresses);
  const [address, setAddress] = useState<Record<string, string>>(emptyAddress);
  const [busy, setBusy] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  async function saveProfile(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/account', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    });
    const data = (await response.json()) as { error?: string };
    if (response.ok) { toast('Profile updated'); router.refresh(); }
    else setError(data.error ?? 'Could not update profile');
    setBusy(false);
  }

  async function addAddress(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/account/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(address),
    });
    const data = (await response.json()) as { address?: Address; error?: string };
    if (response.ok && data.address) {
      setAddresses((current) => [data.address as Address, ...current]);
      setAddress(emptyAddress);
      setShowForm(false);
      toast('Address saved');
      router.refresh();
    } else setError(data.error ?? 'Could not save address');
    setBusy(false);
  }

  async function deleteAddress(id: string) {
    const response = await fetch(`/api/account/addresses/${id}`, { method: 'DELETE' });
    if (response.ok) {
      setAddresses((current) => current.filter((item) => item.id !== id));
      toast('Address removed');
      router.refresh();
    } else toast('Could not remove address', 'error');
  }

  return (
    <div className="space-y-10">
      <section className="border border-ink-line bg-ink-card p-7">
        <p className="eyebrow">Personal details</p>
        <form onSubmit={saveProfile} className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="profile-name">Full name</label>
            <input id="profile-name" className="input" required value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
          </div>
          <div>
            <label className="label" htmlFor="profile-email">Email</label>
            <input id="profile-email" className="input opacity-60" value={user.email} disabled />
          </div>
          <div>
            <label className="label" htmlFor="profile-phone">Phone</label>
            <input id="profile-phone" className="input" value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} placeholder="9876543210" />
          </div>
          <div className="flex items-end">
            <div>
              <p className="text-[11px] uppercase tracking-luxe text-muted">Email status</p>
              <p className={`mt-2 text-sm ${user.emailVerified ? 'text-gold' : 'text-muted'}`}>{user.emailVerified ? 'Verified' : 'Not verified'}</p>
            </div>
          </div>
          <div className="sm:col-span-2"><button disabled={busy} className="btn-gold">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Save changes</button></div>
        </form>
        <p className="mt-5 text-[11px] text-muted">Member since {dateLabel(user.createdAt)}</p>
        {error && <p className="mt-4 text-xs text-red-400">{error}</p>}
      </section>

      <section id="addresses" className="border border-ink-line bg-ink-card p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="eyebrow">Saved addresses</p><h2 className="mt-2 font-display text-2xl">Where we deliver</h2></div>
          <button type="button" onClick={() => setShowForm(!showForm)} className="btn-outline !px-5 !py-2.5"><Plus className="h-4 w-4" /> Add address</button>
        </div>
        {showForm && (
          <form onSubmit={addAddress} className="mt-7 grid gap-4 border-t border-ink-line pt-7 sm:grid-cols-2">
            {Object.keys(emptyAddress).map((key) => (
              <div key={key} className={key === 'line1' || key === 'line2' ? 'sm:col-span-2' : ''}>
                <label className="label">{key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}</label>
                <input required={key !== 'line2'} className="input" value={address[key]} onChange={(event) => setAddress({ ...address, [key]: event.target.value })} />
              </div>
            ))}
            <div className="sm:col-span-2"><button disabled={busy} className="btn-gold">Save address</button></div>
          </form>
        )}
        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {addresses.length ? addresses.map((item) => (
            <div key={item.id} className="border border-ink-line p-5">
              <div className="flex items-start justify-between">
                <p className="flex items-center gap-2 text-sm font-medium"><MapPin className="h-4 w-4 text-gold" /> {item.fullName}</p>
                <button onClick={() => void deleteAddress(item.id)} aria-label="Delete address" className="text-muted hover:text-red-400"><Trash2 className="h-4 w-4" /></button>
              </div>
              <p className="mt-3 text-xs leading-6 text-muted">{item.line1}{item.line2 ? `, ${item.line2}` : ''}<br />{item.city}, {item.state} {item.postalCode}<br />{item.country} · {item.phone}</p>
            </div>
          )) : <p className="text-sm text-muted">No saved addresses yet.</p>}
        </div>
      </section>
    </div>
  );
}

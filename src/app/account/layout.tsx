import Link from 'next/link';
import { LayoutDashboard, MapPin, Package, User } from 'lucide-react';
import { requireUser } from '@/lib/auth';

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser('/account');
  const links = [
    { href: '/account', label: 'Profile', icon: User },
    { href: '/account/orders', label: 'My orders', icon: Package },
    { href: '/account#addresses', label: 'Addresses', icon: MapPin },
    { href: '/account/orders', label: 'Order tracking', icon: LayoutDashboard },
  ];
  return (
    <div className="container-velmax py-14">
      <div className="mb-10 border-b border-ink-line pb-8">
        <p className="eyebrow">My VELMAX</p>
        <h1 className="mt-3 font-display text-5xl">Hello, {user.name.split(' ')[0]}</h1>
      </div>
      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside>
          <nav className="space-y-1 lg:sticky lg:top-28">
            {links.map((link, index) => (
              <Link key={`${link.href}-${index}`} href={link.href} className="flex items-center gap-3 border border-transparent px-4 py-3 text-sm text-muted transition-colors hover:border-ink-line hover:bg-ink-card hover:text-white">
                <link.icon className="h-4 w-4 text-gold/70" /> {link.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}

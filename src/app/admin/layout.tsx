import Link from 'next/link';
import {
  BarChart3,
  BellRing,
  Image as ImageIcon,
  LayoutDashboard,
  MessageSquare,
  Package,
  Percent,
  Settings,
  Shield,
  ShoppingCart,
  Users,
} from 'lucide-react';
import { requireAdmin } from '@/lib/auth';

const links = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/customers', label: 'Customers', icon: Users },
  { href: '/admin/coupons', label: 'Coupons', icon: Percent },
  { href: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
  { href: '/admin/newsletter', label: 'Newsletter', icon: BellRing },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
  { href: '/admin/logs', label: 'Activity log', icon: BarChart3 },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  return (
    <div className="container-velmax py-12">
      <div className="mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-ink-line pb-8">
        <div>
          <p className="eyebrow flex items-center gap-2"><Shield className="h-3.5 w-3.5" /> Secure administration</p>
          <h1 className="mt-3 font-display text-4xl sm:text-5xl">VELMAX Console</h1>
        </div>
        <div className="border border-ink-line px-5 py-3 text-xs text-muted">
          <span className="text-white">{admin.name}</span> · {admin.email}
        </div>
      </div>
      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:sticky lg:top-28 lg:flex-col">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="flex shrink-0 items-center gap-3 border border-transparent px-4 py-3 text-xs text-muted transition-colors hover:border-ink-line hover:bg-ink-card hover:text-white">
                <link.icon className="h-4 w-4 text-gold/70" /> {link.label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}

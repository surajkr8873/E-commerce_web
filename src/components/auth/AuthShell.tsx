import Link from 'next/link';
import type { ReactNode } from 'react';
import { ShieldCheck } from 'lucide-react';

export function AuthShell({ eyebrow, title, description, children, footer }: { eyebrow: string; title: string; description: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="container-velmax grid min-h-[720px] items-center gap-12 py-16 lg:grid-cols-[1fr_0.9fr]">
      <div className="mx-auto w-full max-w-[460px]">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 font-display text-5xl leading-tight">{title}</h1>
        <p className="mt-4 text-sm leading-7 text-muted">{description}</p>
        <div className="mt-9">{children}</div>
        {footer && <div className="mt-7 text-sm text-muted">{footer}</div>}
      </div>
      <div className="relative hidden h-[620px] overflow-hidden border border-ink-line bg-ink-card lg:block">
        <div className="absolute inset-0 flex flex-col justify-between p-12">
          <p className="font-display text-2xl tracking-[0.2em]">VELMAX</p>
          <div>
            <ShieldCheck className="h-9 w-9 text-gold" strokeWidth={1.2} />
            <p className="mt-6 font-display text-4xl leading-tight">A considered experience, from first click to final delivery.</p>
            <p className="mt-4 max-w-sm text-sm leading-7 text-muted">Your account is your doorway to order tracking, saved favourites and a faster checkout.</p>
          </div>
          <p className="text-[10px] uppercase tracking-luxe text-gold">Technology. Refined.</p>
        </div>
        <div className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full border border-gold/10" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full border border-gold/20" />
      </div>
    </div>
  );
}

export function AuthLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link href={href} className="text-gold hover:text-gold-soft">{children}</Link>;
}

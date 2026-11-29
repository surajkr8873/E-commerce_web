import Link from 'next/link';
import type { ReactNode } from 'react';

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description: string; action?: { label: string; href: string } }) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-ink-line bg-ink-card/50 px-6 py-20 text-center">
      {icon && <div className="mb-5 text-gold">{icon}</div>}
      <h2 className="font-display text-3xl">{title}</h2>
      <p className="mt-3 max-w-md text-sm leading-7 text-muted">{description}</p>
      {action && <Link href={action.href} className="btn-gold mt-8">{action.label}</Link>}
    </div>
  );
}

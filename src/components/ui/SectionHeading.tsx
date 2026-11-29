import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

export function SectionHeading({ eyebrow, title, description, href, linkLabel = 'View all' }: { eyebrow: string; title: string; description?: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h2 className="mt-3 font-display text-4xl leading-tight text-white sm:text-5xl">{title}</h2>
        {description && <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{description}</p>}
      </div>
      {href && (
        <Link href={href} className="link-gold shrink-0">
          {linkLabel} <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

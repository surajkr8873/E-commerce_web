import type { Metadata } from 'next';
import { PageHero } from '@/components/ui/PageHero';
import { FaqList } from '@/components/faq/FaqList';
import Link from 'next/link';

export const metadata: Metadata = { title: 'FAQ', description: 'Answers to common VELMAX questions.' };

export default function FaqPage() {
  return (
    <>
      <PageHero eyebrow="Good to know" title="Frequently Asked Questions" description="Clear answers to the questions we hear most. Still need help? Our concierge team is one message away." />
      <div className="container-velmax grid gap-12 py-16 lg:grid-cols-[1fr_260px]">
        <FaqList />
        <aside className="h-fit border border-ink-line bg-ink-card p-7">
          <p className="eyebrow">Still curious?</p>
          <p className="mt-4 text-sm leading-7 text-muted">Our team can help with product selection, order questions and everything in between.</p>
          <Link href="/contact" className="btn-outline mt-6 w-full">Contact us</Link>
        </aside>
      </div>
    </>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { unsplash } from '@/lib/constants';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const metadata: Metadata = { title: 'About Us', description: 'The story and philosophy behind VELMAX.' };

const values = [
  { number: '01', title: 'Curation over catalogue', body: 'We would rather offer fifty objects we believe in than five thousand we do not. Every product earns its place.' },
  { number: '02', title: 'Clarity in every detail', body: 'Honest specifications, transparent pricing and real support. Premium should never mean uncertainty.' },
  { number: '03', title: 'Service that continues', body: 'Our relationship does not end at delivery. We are here for setup, questions and the years that follow.' },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="Our story" title="Technology, refined." description="VELMAX began with a simple idea: exceptional technology deserves an equally exceptional experience." />
      <section className="container-velmax grid items-center gap-12 py-20 lg:grid-cols-2">
        <div className="relative h-[480px] overflow-hidden border border-ink-line bg-ink-card">
          <Image src={unsplash('1497366754035-f200968a6e72', 1200)} alt="Considered modern workspace" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover opacity-85" />
        </div>
        <div>
          <p className="eyebrow">Who we are</p>
          <h2 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">A different kind of electronics store.</h2>
          <p className="mt-6 text-sm leading-8 text-muted">We built VELMAX for people who see technology as an extension of themselves — the tools they create with, the sound they live with, and the devices that keep their world moving. Our team selects each product for build quality, design integrity and long-term value.</p>
          <p className="mt-5 text-sm leading-8 text-muted">From the first page you browse to the moment your order arrives, every interaction is designed to feel calm, considered and genuinely useful.</p>
          <Link href="/shop" className="btn-gold mt-8">Explore the collection <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
      <section className="border-y border-ink-line bg-ink-soft py-20">
        <div className="container-velmax">
          <SectionHeading eyebrow="What guides us" title="Our Principles" />
          <div className="grid gap-px border border-ink-line bg-ink-line md:grid-cols-3">
            {values.map((value) => (
              <div key={value.number} className="bg-ink-card p-9">
                <span className="font-display text-4xl text-gold/40">{value.number}</span>
                <h3 className="mt-6 font-display text-2xl">{value.title}</h3>
                <p className="mt-4 text-sm leading-8 text-muted">{value.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="container-velmax py-20 text-center">
        <p className="eyebrow">The invitation</p>
        <h2 className="mt-4 font-display text-4xl sm:text-5xl">Experience the difference.</h2>
        <Link href="/shop" className="btn-gold mt-8">Shop VELMAX <ArrowRight className="h-4 w-4" /></Link>
      </section>
    </>
  );
}

'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function HomeHero({ image, eyebrow = 'The VELMAX Edit · 2026' }: { image: string; eyebrow?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-ink-line bg-ink">
      <div className="container-velmax grid min-h-[620px] items-center gap-10 py-16 lg:grid-cols-[1fr_1.05fr] lg:py-20">
        <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="relative z-10">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-6 max-w-2xl font-display text-[clamp(3rem,6.5vw,6.5rem)] leading-[0.94] tracking-tight text-white">
            Experience<br />Technology<br /><span className="italic text-gold">Differently.</span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-8 text-muted">
            Discover premium electronics designed for the way you live, work and create.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/shop" className="btn-gold">Explore Collection <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/new-arrivals" className="btn-outline">Shop Now</Link>
          </div>
          <div className="mt-14 flex gap-10 border-t border-ink-line pt-6">
            {[
              ['Curated', 'Only the exceptional'],
              ['Authentic', 'Verified brands'],
              ['Considered', 'Service that lasts'],
            ].map(([title, subtitle]) => (
              <div key={title}>
                <p className="text-xs uppercase tracking-luxe text-gold">{title}</p>
                <p className="mt-1.5 text-[11px] text-muted">{subtitle}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="relative h-[380px] overflow-hidden bg-ink-card sm:h-[520px] lg:h-[580px]"
        >
          <Image src={image} alt="Premium VELMAX electronics collection" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between">
            <div>
              <p className="eyebrow">Featured edit</p>
              <p className="mt-1 font-display text-2xl text-white">Objects of intent</p>
            </div>
            <Link href="/shop" className="flex h-11 w-11 items-center justify-center border border-white/30 text-white transition-colors hover:border-gold hover:text-gold" aria-label="Explore collection"><ArrowRight className="h-4 w-4" /></Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

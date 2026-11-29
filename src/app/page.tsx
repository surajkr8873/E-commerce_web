import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BadgeCheck, Headphones, PackageCheck, Quote, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getHomeData } from '@/lib/services/catalog';
import { unsplash } from '@/lib/constants';
import { HomeHero } from '@/components/home/HomeHero';
import { FeaturedCategories } from '@/components/home/FeaturedCategories';
import { ProductGrid } from '@/components/product/ProductCard';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { NewsletterForm } from '@/components/home/NewsletterForm';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [data, reviews] = await Promise.all([
    getHomeData(),
    prisma.review.findMany({ where: { status: 'APPROVED' }, include: { user: { select: { name: true } }, product: { select: { name: true } } }, orderBy: { createdAt: 'desc' }, take: 3 }),
  ]);
  const heroImage = data.banner?.image ?? unsplash('1505740420928-5e560c06d30e', 1600);

  return (
    <>
      <HomeHero image={heroImage} />

      <FeaturedCategories categories={data.categories} />

      <section className="border-y border-ink-line bg-ink-soft py-24">
        <div className="container-velmax">
          <SectionHeading eyebrow="The most wanted" title="Best Selling Products" description="The pieces our customers keep coming back for." href="/best-sellers" />
          <ProductGrid products={data.bestSellers} priorityFirst />
        </div>
      </section>

      <section className="container-velmax py-24">
        <SectionHeading eyebrow="Just landed" title="New Arrivals" description="The latest additions to the VELMAX collection." href="/new-arrivals" />
        <ProductGrid products={data.newArrivals} />
      </section>

      <section className="container-velmax pb-24">
        <SectionHeading eyebrow="In demand" title="Trending Gadgets" description="What the world is talking about, right now." href="/shop" />
        <ProductGrid products={data.trending} />
      </section>

      {/* Premium collections */}
      <section className="border-y border-ink-line bg-ink-soft py-24">
        <div className="container-velmax">
          <SectionHeading eyebrow="The VELMAX standard" title="Premium Collections" description="Considered groupings for every part of your day." href="/shop" />
          <div className="grid gap-5 lg:grid-cols-3">
            {[
              { title: 'The Creative Studio', label: 'Computing', image: '1517336714731-489689fd1ca8', href: '/shop/laptops-computers', copy: 'Tools built for ideas that refuse to wait.' },
              { title: 'Quiet, Please', label: 'Audio', image: '1505740420928-5e560c06d30e', href: '/shop/headphones-audio', copy: 'Sound that brings your world into focus.' },
              { title: 'Play in Colour', label: 'Gaming', image: '1606144042614-b2417e99c4e3', href: '/shop/gaming', copy: 'Performance you can feel in every frame.' },
            ].map((item) => (
              <Link key={item.title} href={item.href} className="group relative min-h-[380px] overflow-hidden border border-ink-line">
                <Image src={unsplash(item.image, 900)} alt={item.title} fill sizes="(max-width: 1024px) 100vw, 33vw" className="object-cover opacity-65 transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-8">
                  <p className="eyebrow">{item.label}</p>
                  <h3 className="mt-3 font-display text-3xl text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted">{item.copy}</p>
                  <span className="link-gold mt-6">Discover <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Exclusive offers */}
      <section className="container-velmax py-24">
        <div className="grid items-center gap-10 border border-gold/20 bg-ink-card p-8 lg:grid-cols-[1fr_auto] lg:p-14">
          <div>
            <p className="eyebrow">A private invitation</p>
            <h2 className="mt-4 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">A little more, for those who know.</h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted">New to VELMAX? Use <span className="font-semibold text-gold">WELCOME500</span> for ₹500 off your first order, or enjoy 10% off with <span className="font-semibold text-gold">VELMAX10</span>. Terms apply.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-gold">Shop the collection <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/terms" className="btn-outline">Offer terms</Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 text-center">
            {[['10%', 'Off with VELMAX10'], ['₹500', 'First order credit'], ['7 days', 'Easy returns'], ['24/7', 'Concierge care']].map(([value, label]) => (
              <div key={label} className="border border-ink-line px-6 py-7">
                <p className="font-display text-3xl text-gold">{value}</p>
                <p className="mt-2 text-[10px] uppercase tracking-luxe text-muted">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="border-y border-ink-line bg-ink-soft py-24">
        <div className="container-velmax">
          <SectionHeading eyebrow="The VELMAX promise" title="Why Choose VELMAX" description="Premium is not just the product. It is the entire experience." />
          <div className="grid gap-px border border-ink-line bg-ink-line sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: BadgeCheck, title: 'Authenticity assured', copy: 'Every product is sourced through authorised channels and verified before dispatch.' },
              { icon: Truck, title: 'Considered delivery', copy: 'Insured, tracked shipping with complimentary delivery on orders over ₹49,999.' },
              { icon: ShieldCheck, title: 'Secure by design', copy: 'Encrypted payments, verified gateways and transparent order records.' },
              { icon: Headphones, title: 'Human support', copy: 'A dedicated concierge team, available before and long after your purchase.' },
            ].map((item) => (
              <div key={item.title} className="bg-ink-card p-8">
                <item.icon className="h-6 w-6 text-gold" strokeWidth={1.4} />
                <h3 className="mt-6 font-display text-xl">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted">{item.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Customer reviews */}
      <section className="container-velmax py-24">
        <SectionHeading eyebrow="In their words" title="Customer Reviews" description="Real experiences from the VELMAX community." />
        {reviews.length ? (
          <div className="grid gap-5 lg:grid-cols-3">
            {reviews.map((review) => (
              <div key={review.id} className="flex flex-col border border-ink-line bg-ink-card p-8">
                <Quote className="h-6 w-6 text-gold/50" />
                <p className="mt-5 flex-1 text-sm leading-8 text-white/85">“{review.body}”</p>
                <div className="mt-8 flex items-center gap-3 border-t border-ink-line pt-5">
                  <div className="flex h-9 w-9 items-center justify-center bg-gold/10 font-display text-gold">{review.user.name.charAt(0)}</div>
                  <div><p className="text-sm">{review.user.name}</p><p className="text-[11px] text-muted">Verified · {review.product.name}</p></div>
                  <span className="ml-auto text-gold">{'★'.repeat(review.rating)}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted">Reviews will appear here once our community shares its first experiences.</p>
        )}
      </section>

      {/* Newsletter */}
      <section className="border-t border-ink-line bg-ink-soft py-20">
        <div className="container-velmax grid items-center gap-8 lg:grid-cols-2">
          <div>
            <Sparkles className="h-6 w-6 text-gold" strokeWidth={1.4} />
            <h2 className="mt-5 font-display text-4xl sm:text-5xl">The occasional dispatch.</h2>
            <p className="mt-3 max-w-lg text-sm leading-7 text-muted">New arrivals, considered stories and private offers. Sent sparingly, always with intention.</p>
          </div>
          <NewsletterForm />
        </div>
      </section>

      <section className="container-velmax flex flex-wrap items-center justify-between gap-4 py-10 text-xs text-muted">
        <span className="flex items-center gap-2"><PackageCheck className="h-4 w-4 text-gold" /> Insured delivery across India</span>
        <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-gold" /> 7-day replacement guarantee</span>
        <Link href="/about" className="link-gold">Our story <ArrowRight className="h-3.5 w-3.5" /></Link>
      </section>
    </>
  );
}

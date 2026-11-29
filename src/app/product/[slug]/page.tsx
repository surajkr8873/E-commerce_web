import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getProductBySlug, getRelatedProducts } from '@/lib/services/catalog';
import { formatPrice } from '@/lib/utils';
import { ProductGallery } from '@/components/product/ProductGallery';
import { ProductPurchase } from '@/components/product/ProductPurchase';
import { ProductGrid } from '@/components/product/ProductCard';
import { RecentlyViewed } from '@/components/product/RecentlyViewed';
import { SectionHeading } from '@/components/ui/SectionHeading';

export const dynamic = 'force-dynamic';

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await prisma.product.findFirst({ where: { slug: params.slug, isActive: true }, include: { images: true } });
  if (!product) return { title: 'Product not found' };
  const price = product.discountPrice ?? product.price;
  return {
    title: product.name,
    description: product.shortDesc ?? product.description.slice(0, 160),
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: { title: product.name, description: product.description.slice(0, 200), images: product.images[0]?.url ? [product.images[0].url] : [] },
  };
}

export default async function ProductPage({ params }: Props) {
  const record = await prisma.product.findFirst({ where: { slug: params.slug, isActive: true } });
  if (!record) notFound();
  const [product, related] = await Promise.all([getProductBySlug(params.slug), getRelatedProducts(record)]);
  if (!product) notFound();

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images,
    description: product.description,
    sku: product.sku,
    brand: { '@type': 'Brand', name: product.brand.name },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: Math.max(1, product.reviewCount) },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: Number(product.discountPrice ?? product.price),
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/product/${product.slug}`,
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="container-velmax py-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted">
          <Link href="/" className="hover:text-gold">Home</Link><ChevronRight className="h-3 w-3" />
          <Link href="/shop" className="hover:text-gold">Shop</Link><ChevronRight className="h-3 w-3" />
          <Link href={`/shop/${product.category.slug}`} className="hover:text-gold">{product.category.name}</Link><ChevronRight className="h-3 w-3" />
          <span className="text-white">{product.name}</span>
        </nav>

        <div className="mt-10 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />
          <div><ProductPurchase product={product} /></div>
        </div>

        <section className="mt-20 border-t border-ink-line pt-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">The details</p><h2 className="mt-2 font-display text-3xl">About this product</h2></div>
            <span className="text-xs text-muted">SKU {product.sku} · {formatPrice(product.price)}</span>
          </div>
          <p className="mt-6 max-w-3xl text-sm leading-8 text-muted">{product.description}</p>
          {product.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">{product.tags.map((tag) => <span key={tag} className="border border-ink-line px-3 py-1.5 text-[10px] uppercase tracking-luxe text-muted">{tag}</span>)}</div>
          )}
        </section>
      </div>

      {related.length > 0 && (
        <section className="border-y border-ink-line bg-ink-soft py-20">
          <div className="container-velmax"><SectionHeading eyebrow="You may also like" title="Related Products" href={`/shop/${product.category.slug}`} /><ProductGrid products={related} /></div>
        </section>
      )}
      <RecentlyViewed currentSlug={product.slug} />
    </>
  );
}

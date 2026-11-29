import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { unsplash } from '@/lib/constants';
import { SectionHeading } from '../ui/SectionHeading';

type Category = { id: string; name: string; slug: string; description: string | null; image: string | null };
const FALLBACK_IDS: Record<string, string> = {
  smartphones: '1592750475338-74b7b21085ab',
  'laptops-computers': '1517336714731-489689fd1ca8',
  'headphones-audio': '1505740420928-5e560c06d30e',
  smartwatches: '1546868871-7041f2a55e12',
  gaming: '1606144042614-b2417e99c4e3',
  cameras: '1516035069371-29a1b244cc32',
  accessories: '1587829741301-dc798b83add3',
};

export function FeaturedCategories({ categories }: { categories: Category[] }) {
  return (
    <section className="container-velmax py-24">
      <SectionHeading eyebrow="Shop by intent" title="Featured Categories" description="Every category, thoughtfully edited. Find the device that fits your life." href="/shop" />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {categories.map((category, index) => {
          const image = category.image ?? unsplash(FALLBACK_IDS[category.slug] ?? '1517336714731-489689fd1ca8');
          return (
            <Link
              key={category.id}
              href={`/shop/${category.slug}`}
              className={`group relative overflow-hidden border border-ink-line bg-ink-card ${index === 0 ? 'col-span-2 row-span-2 min-h-[300px] lg:min-h-[420px]' : 'min-h-[150px] lg:min-h-[202px]'}`}
            >
              <Image src={image} alt={category.name} fill sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover opacity-70 transition-all duration-700 group-hover:scale-105 group-hover:opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 lg:p-7">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-luxe text-gold">Category {String(index + 1).padStart(2, '0')}</p>
                    <h3 className={`mt-2 font-display leading-tight text-white ${index === 0 ? 'text-3xl lg:text-4xl' : 'text-xl lg:text-2xl'}`}>{category.name}</h3>
                    <p className="mt-1.5 hidden text-xs text-muted sm:block">{category.description}</p>
                  </div>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-muted transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-gold" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

import type { Metadata } from 'next';
import { CatalogView } from '@/components/shop/CatalogView';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Best Sellers', description: 'The most-loved products in the VELMAX collection.' };

export default function BestSellersPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const get = (key: string) => { const value = searchParams[key]; return Array.isArray(value) ? value[0] : value; };
  return (
    <CatalogView
      eyebrow="Customer favourites"
      title="Best Sellers"
      description="Tried, tested and repeatedly chosen. These are the pieces our community keeps returning to."
      query={{ bestSeller: true, sort: get('sort') ?? 'bestselling', category: get('category'), brand: get('brand'), page: get('page') ? Number(get('page')) : 1, limit: 12 }}
    />
  );
}

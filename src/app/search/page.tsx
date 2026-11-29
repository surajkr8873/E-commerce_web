import type { Metadata } from 'next';
import { CatalogView } from '@/components/shop/CatalogView';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Search', description: 'Search the VELMAX collection.' };

export default function SearchPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const raw = searchParams.q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? '';
  const get = (key: string) => { const value = searchParams[key]; return Array.isArray(value) ? value[0] : value; };
  return (
    <CatalogView
      eyebrow="Search results"
      title={q ? `Results for “${q}”` : 'Search'}
      description={q ? 'Matching products from the VELMAX catalogue. Refine further using the filters.' : 'Use the search icon in the header to find a product, brand or category.'}
      query={{
        q,
        category: get('category'),
        brand: get('brand'),
        minPrice: get('minPrice') ? Number(get('minPrice')) : undefined,
        maxPrice: get('maxPrice') ? Number(get('maxPrice')) : undefined,
        rating: get('rating') ? Number(get('rating')) : undefined,
        available: get('available') === 'true',
        discounted: get('discounted') === 'true',
        newArrivals: get('newArrivals') === 'true',
        sort: get('sort') ?? 'relevant',
        page: get('page') ? Number(get('page')) : 1,
        limit: 12,
      }}
    />
  );
}

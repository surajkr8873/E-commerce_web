import type { Metadata } from 'next';
import { CatalogView } from '@/components/shop/CatalogView';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Shop All', description: 'Explore the complete VELMAX collection of premium electronics and gadgets.' };

export default function ShopPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const get = (key: string) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const number = (key: string) => (get(key) ? Number(get(key)) : undefined);
  return (
    <CatalogView
      eyebrow="The collection"
      title="Shop All"
      description="Every object in the VELMAX edit — selected for quality, designed to last, and backed by people who care."
      query={{
        q: get('q'),
        category: get('category'),
        brand: get('brand'),
        minPrice: number('minPrice'),
        maxPrice: number('maxPrice'),
        rating: number('rating'),
        available: get('available') === 'true',
        discounted: get('discounted') === 'true',
        newArrivals: get('newArrivals') === 'true',
        sort: get('sort'),
        page: number('page'),
        limit: 12,
      }}
    />
  );
}

import type { Metadata } from 'next';
import { CatalogView } from '@/components/shop/CatalogView';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'New Arrivals', description: 'The newest additions to the VELMAX collection.' };

export default function NewArrivalsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const get = (key: string) => { const value = searchParams[key]; return Array.isArray(value) ? value[0] : value; };
  return (
    <CatalogView
      eyebrow="Just landed"
      title="New Arrivals"
      description="Fresh thinking, carefully selected. Be among the first to experience what's next."
      query={{ newArrivals: true, sort: get('sort') ?? 'newest', category: get('category'), brand: get('brand'), page: get('page') ? Number(get('page')) : 1, limit: 12 }}
    />
  );
}

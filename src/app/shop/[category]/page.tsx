import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { CatalogView } from '@/components/shop/CatalogView';

export const dynamic = 'force-dynamic';

type Params = { params: { category: string }; searchParams: Record<string, string | string[] | undefined> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const category = await prisma.category.findUnique({ where: { slug: params.category } });
  return {
    title: category?.name ?? 'Category',
    description: category?.description ?? `Explore the VELMAX ${params.category} collection.`,
  };
}

export default async function CategoryPage({ params, searchParams }: Params) {
  const category = await prisma.category.findUnique({ where: { slug: params.category } });
  if (!category || !category.isActive) notFound();
  const get = (key: string) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const number = (key: string) => (get(key) ? Number(get(key)) : undefined);

  return (
    <CatalogView
      eyebrow="Category"
      title={category.name}
      description={category.description ?? `Explore our ${category.name.toLowerCase()} collection — premium choices, thoughtfully edited.`}
      fixedCategory={{ name: category.name, slug: category.slug, description: category.description, image: category.image }}
      query={{
        q: get('q'),
        category: category.slug,
        brand: get('brand'),
        minPrice: number('minPrice'),
        maxPrice: number('maxPrice'),
        rating: number('rating'),
        available: get('available') === 'true',
        discounted: get('discounted') === 'true',
        newArrivals: get('newArrivals') === 'true',
        sort: get('sort') ?? 'newest',
        page: number('page'),
        limit: 12,
      }}
    />
  );
}

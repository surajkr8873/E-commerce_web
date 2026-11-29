import { Suspense } from 'react';
import { PackageSearch } from 'lucide-react';
import { queryProducts, type ProductQuery } from '@/lib/services/catalog';
import { ProductGrid } from '../product/ProductCard';
import { FilterPanel } from './FilterPanel';
import { ActiveQuery, Pagination, SortSelect } from './CatalogToolbar';
import { EmptyState } from '../ui/EmptyState';

export async function CatalogView({
  title,
  eyebrow,
  description,
  query,
  fixedCategory,
}: {
  title: string;
  eyebrow: string;
  description: string;
  query: ProductQuery;
  fixedCategory?: { name: string; slug: string; description?: string | null; image?: string | null };
}) {
  const result = await queryProducts(query);
  const q = query.q?.trim() ?? '';

  return (
    <>
      <section className="border-b border-ink-line bg-ink-soft py-14">
        <div className="container-velmax">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-4 font-display text-5xl leading-tight sm:text-6xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{description}</p>
        </div>
      </section>

      <div className="container-velmax py-12">
        <div className="grid gap-10 lg:grid-cols-[230px_1fr]">
          <Suspense fallback={<div className="hidden h-96 animate-pulse bg-ink-card lg:block" />}>
            <FilterPanel facets={result.facets} activeCategory={fixedCategory?.slug ?? query.category} />
          </Suspense>
          <div>
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b border-ink-line pb-5">
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-xs uppercase tracking-luxe text-muted">{result.total} {result.total === 1 ? 'product' : 'products'}</p>
                {q && <><ActiveQuery query={q} /></>}
              </div>
              <Suspense fallback={<div className="h-11 w-48 animate-pulse bg-ink-card" />}>
                <SortSelect current={query.sort} />
              </Suspense>
            </div>

            {result.items.length ? (
              <>
                <ProductGrid products={result.items} priorityFirst />
                <Suspense fallback={null}><Pagination page={result.page} totalPages={result.totalPages} /></Suspense>
              </>
            ) : (
              <EmptyState
                icon={<PackageSearch className="h-8 w-8" strokeWidth={1.2} />}
                title={q ? 'No matching products' : 'Nothing here yet'}
                description={q ? `We couldn't find anything for “${q}”. Try a different search or clear your filters.` : 'Try adjusting your filters to discover more of the collection.'}
                action={{ label: q ? 'Clear search' : 'Explore all products', href: q ? '/shop' : '/shop' }}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

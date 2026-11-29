import { Prisma, type Product } from '@prisma/client';
import { prisma } from '../prisma';
import type { ProductCardData, ProductDetailData } from '@/types';

type ProductWithRelations = Prisma.ProductGetPayload<{
  include: { category: true; brand: true; images: { orderBy: { sortOrder: 'asc' } }; variants: { orderBy: { sortOrder: 'asc' } } };
}>;

const include = {
  category: true,
  brand: true,
  images: { orderBy: { sortOrder: 'asc' as const } },
  variants: { orderBy: { sortOrder: 'asc' as const } },
} satisfies Prisma.ProductInclude;

export function toCard(product: ProductWithRelations): ProductCardData {
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    price: Number(product.price),
    discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
    stock: product.stock,
    rating: product.rating,
    reviewCount: product.reviewCount,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    image: product.images[0]?.url ?? '',
    images: product.images.map((image) => image.url),
    category: { name: product.category.name, slug: product.category.slug },
    brand: { name: product.brand.name, slug: product.brand.slug },
    createdAt: product.createdAt.toISOString(),
  };
}

export type ProductQuery = {
  q?: string;
  category?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  available?: boolean;
  discounted?: boolean;
  newArrivals?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
};

export type ProductResult = {
  items: ProductCardData[];
  total: number;
  page: number;
  totalPages: number;
  facets: { brands: { name: string; slug: string; count: number }[]; categories: { name: string; slug: string; count: number }[]; maxPrice: number };
};

function buildWhere(query: ProductQuery): Prisma.ProductWhereInput {
  const where: Prisma.ProductWhereInput = { isActive: true };
  if (query.q?.trim()) {
    const q = query.q.trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { sku: { contains: q, mode: 'insensitive' } },
      { shortDesc: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { keywords: { has: q.toLowerCase() } },
      { tags: { has: q.toLowerCase() } },
      { brand: { name: { contains: q, mode: 'insensitive' } } },
      { category: { name: { contains: q, mode: 'insensitive' } } },
    ];
  }
  if (query.category) where.category = { slug: query.category };
  if (query.brand) where.brand = { slug: query.brand };
  if (query.minPrice !== undefined) where.price = { ...(where.price as object), gte: query.minPrice };
  if (query.maxPrice !== undefined) where.price = { ...(where.price as object), lte: query.maxPrice };
  if (query.rating) where.rating = { gte: query.rating };
  if (query.available) where.stock = { gt: 0 };
  if (query.discounted) where.discountPrice = { not: null };
  if (query.newArrivals) where.isNewArrival = true;
  if (query.featured) where.isFeatured = true;
  if (query.bestSeller) where.isBestSeller = true;
  return where;
}

const orderByMap: Record<string, Prisma.ProductOrderByWithRelationInput[]> = {
  'price-asc': [{ price: 'asc' }],
  'price-desc': [{ price: 'desc' }],
  newest: [{ createdAt: 'desc' }],
  bestselling: [{ isBestSeller: 'desc' }, { reviewCount: 'desc' }],
  rating: [{ rating: 'desc' }, { reviewCount: 'desc' }],
};

export async function queryProducts(query: ProductQuery = {}): Promise<ProductResult> {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(query.limit) || 12));
  const where = buildWhere(query);
  const sort = query.sort ?? 'relevant';

  let records: ProductWithRelations[];
  let total: number;

  if (sort === 'relevant' && query.q?.trim()) {
    const all = await prisma.product.findMany({ where, include });
    const q = query.q.trim().toLowerCase();
    const score = (p: ProductWithRelations) =>
      (p.name.toLowerCase().startsWith(q) ? 100 : 0) +
      (p.name.toLowerCase().includes(q) ? 30 : 0) +
      (p.brand.name.toLowerCase().includes(q) ? 20 : 0) +
      (p.category.name.toLowerCase().includes(q) ? 10 : 0) +
      (p.keywords.some((k) => k.includes(q)) ? 8 : 0) +
      p.rating;
    records = all.sort((a, b) => score(b) - score(a));
    total = records.length;
    records = records.slice((page - 1) * limit, page * limit);
  } else {
    const orderBy = orderByMap[sort] ?? [{ isFeatured: 'desc' as const }, { createdAt: 'desc' as const }];
    [records, total] = await Promise.all([
      prisma.product.findMany({ where, include, orderBy, skip: (page - 1) * limit, take: limit }),
      prisma.product.count({ where }),
    ]);
  }

  const facets = await prisma.product.groupBy({
    by: ['brandId'],
    where: { isActive: true },
    _count: { _all: true },
  });
  const brands = await prisma.brand.findMany({
    where: { id: { in: facets.map((f) => f.brandId) } },
    select: { name: true, slug: true, id: true },
  });
  const categoryFacets = await prisma.product.groupBy({
    by: ['categoryId'],
    where: { isActive: true },
    _count: { _all: true },
  });
  const categories = await prisma.category.findMany({
    where: { id: { in: categoryFacets.map((f) => f.categoryId) } },
    select: { name: true, slug: true, id: true },
  });
  const maxPriceResult = await prisma.product.aggregate({ _max: { price: true }, where: { isActive: true } });

  return {
    items: records.map(toCard),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    facets: {
      brands: brands
        .map((b) => ({ name: b.name, slug: b.slug, count: facets.find((f) => f.brandId === b.id)?._count._all ?? 0 }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      categories: categories
        .map((c) => ({ name: c.name, slug: c.slug, count: categoryFacets.find((f) => f.categoryId === c.id)?._count._all ?? 0 }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      maxPrice: Number(maxPriceResult._max.price ?? 200000),
    },
  };
}

export async function getProductBySlug(slug: string): Promise<ProductDetailData | null> {
  const product = await prisma.product.findFirst({ where: { slug, isActive: true }, include });
  if (!product) return null;
  const reviews = await prisma.review.findMany({
    where: { productId: product.id, status: 'APPROVED' },
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
    take: 30,
  });
  return {
    ...toCard(product),
    description: product.description,
    shortDesc: product.shortDesc,
    tags: product.tags,
    keywords: product.keywords,
    specs: (product.specs ?? {}) as Record<string, string>,
    variants: product.variants.map((v) => ({
      id: v.id,
      name: v.name,
      value: v.value,
      priceDelta: Number(v.priceDelta),
      stock: v.stock,
      sku: v.sku,
    })),
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      createdAt: r.createdAt.toISOString(),
      user: { name: r.user.name },
    })),
    avgRating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : product.rating,
  };
}

export async function getSuggestions(q: string, limit = 6) {
  if (!q.trim()) return [];
  const results = await queryProducts({ q, limit });
  return results.items.slice(0, limit).map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    image: p.image,
    price: p.discountPrice ?? p.price,
    category: p.category.name,
    brand: p.brand.name,
  }));
}

export async function getRecentlyViewed(ids: string[]) {
  if (!ids.length) return [];
  const records = await prisma.product.findMany({ where: { id: { in: ids.slice(0, 8) }, isActive: true }, include });
  const order = new Map(ids.map((id, index) => [id, index]));
  return records.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0)).map(toCard);
}

export async function getRelatedProducts(product: Product, limit = 4) {
  const related = await prisma.product.findMany({
    where: { isActive: true, OR: [{ categoryId: product.categoryId }, { brandId: product.brandId }], id: { not: product.id } },
    include,
    take: limit,
    orderBy: { isBestSeller: 'desc' },
  });
  return related.map(toCard);
}

export async function getHomeData() {
  const [bestSellers, newArrivals, trending, featured, categories, banners] = await Promise.all([
    queryProducts({ bestSeller: true, limit: 8, sort: 'bestselling' }),
    queryProducts({ newArrivals: true, limit: 8, sort: 'newest' }),
    queryProducts({ sort: 'rating', limit: 8 }),
    queryProducts({ featured: true, limit: 4 }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.banner.findMany({ where: { isActive: true, position: 'home-hero' }, orderBy: { sortOrder: 'asc' }, take: 1 }),
  ]);
  return { bestSellers: bestSellers.items, newArrivals: newArrivals.items, trending: trending.items, featured: featured.items, categories, banner: banners[0] ?? null };
}

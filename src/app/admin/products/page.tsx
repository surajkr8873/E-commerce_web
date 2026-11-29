import { prisma } from '@/lib/prisma';
import { ProductManager, type AdminProduct } from '@/components/admin/ProductManager';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const [products, categories, brands] = await Promise.all([
    prisma.product.findMany({
      include: { images: { orderBy: { sortOrder: 'asc' } }, variants: { orderBy: { sortOrder: 'asc' } }, category: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, name: true } }),
    prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ]);
  const mapped: (AdminProduct & { categoryName?: string })[] = products.map((product) => ({
    id: product.id,
    name: product.name,
    slug: product.slug,
    sku: product.sku,
    description: product.description,
    shortDesc: product.shortDesc,
    price: Number(product.price),
    discountPrice: product.discountPrice ? Number(product.discountPrice) : null,
    stock: product.stock,
    categoryId: product.categoryId,
    brandId: product.brandId,
    tags: product.tags,
    keywords: product.keywords,
    specs: (product.specs ?? {}) as Record<string, string>,
    isFeatured: product.isFeatured,
    isNewArrival: product.isNewArrival,
    isBestSeller: product.isBestSeller,
    isActive: product.isActive,
    images: product.images.map((image) => ({ url: image.url, alt: image.alt, sortOrder: image.sortOrder })),
    variants: product.variants.map((variant) => ({ name: variant.name, value: variant.value, priceDelta: Number(variant.priceDelta), stock: variant.stock, sku: variant.sku })),
    categoryName: product.category.name,
  }));
  return <ProductManager products={mapped} categories={categories} brands={brands} />;
}

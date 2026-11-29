export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { queryProducts } from '@/lib/services/catalog';
import { slugify } from '@/lib/utils';
import { productSchema } from '@/lib/validation';

export async function GET(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const params = new URL(request.url).searchParams;
    const result = await queryProducts({
      q: params.get('q') ?? undefined,
      category: params.get('category') ?? undefined,
      sort: params.get('sort') ?? 'newest',
      page: Number(params.get('page')) || 1,
      limit: Number(params.get('limit')) || 20,
    });
    const records = await prisma.product.findMany({
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: { orderBy: { sortOrder: 'asc' } },
        category: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    const products = records.map((product) => ({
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
      specs: product.specs,
      isFeatured: product.isFeatured,
      isNewArrival: product.isNewArrival,
      isBestSeller: product.isBestSeller,
      isActive: product.isActive,
      images: product.images.map((image) => ({ url: image.url, alt: image.alt, sortOrder: image.sortOrder })),
      variants: product.variants.map((variant) => ({ name: variant.name, value: variant.value, priceDelta: Number(variant.priceDelta), stock: variant.stock, sku: variant.sku })),
      categoryName: product.category.name,
    }));
    return apiOk({ result, products });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = productSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const input = parsed.data;
    if (input.discountPrice && input.discountPrice >= input.price) return apiError('Discount price must be lower than price', 422);
    const slug = `${slugify(input.name)}-${Math.random().toString(36).slice(2, 6)}`;
    const product = await prisma.product.create({
      data: {
        name: input.name,
        slug,
        sku: input.sku,
        description: input.description,
        shortDesc: input.shortDesc || null,
        price: input.price,
        discountPrice: input.discountPrice ?? null,
        stock: input.stock,
        categoryId: input.categoryId,
        brandId: input.brandId,
        tags: input.tags,
        keywords: input.keywords,
        specs: input.specs,
        isFeatured: input.isFeatured,
        isNewArrival: input.isNewArrival,
        isBestSeller: input.isBestSeller,
        isActive: input.isActive,
        images: { create: input.images.map((image, i) => ({ url: image.url, alt: image.alt ?? input.name, sortOrder: image.sortOrder ?? i })) },
        variants: { create: input.variants.map((variant, i) => ({ name: variant.name, value: variant.value, priceDelta: variant.priceDelta, stock: variant.stock, sku: variant.sku, sortOrder: i })) },
      },
    });
    await prisma.inventory.create({ data: { productId: product.id, quantity: input.stock } });
    await prisma.adminActivityLog.create({ data: { adminId: admin.id, action: 'PRODUCT_CREATE', entity: 'Product', entityId: product.id, details: { name: product.name } } });
    return apiOk({ product }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { productSchema } from '@/lib/validation';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const product = await prisma.product.findUnique({
      where: { id: params.id },
      include: { images: { orderBy: { sortOrder: 'asc' } }, variants: true, inventory: true },
    });
    if (!product) return apiError('Product not found', 404);
    return apiOk({ product: { ...product, specs: product.specs } });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = productSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const input = parsed.data;
    if (input.discountPrice && input.discountPrice >= input.price) return apiError('Discount price must be lower than price', 422);
    const product = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id: params.id },
        data: {
          name: input.name,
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
        },
      });
      await tx.productImage.deleteMany({ where: { productId: params.id } });
      await tx.productImage.createMany({ data: input.images.map((image, i) => ({ productId: params.id, url: image.url, alt: image.alt ?? input.name, sortOrder: image.sortOrder ?? i })) });
      await tx.productVariant.deleteMany({ where: { productId: params.id } });
      await tx.productVariant.createMany({ data: input.variants.map((variant, i) => ({ productId: params.id, name: variant.name, value: variant.value, priceDelta: variant.priceDelta, stock: variant.stock, sku: variant.sku, sortOrder: i })) });
      await tx.inventory.upsert({ where: { productId: params.id }, create: { productId: params.id, quantity: input.stock }, update: { quantity: input.stock } });
      return updated;
    });
    await prisma.adminActivityLog.create({ data: { adminId: admin.id, action: 'PRODUCT_UPDATE', entity: 'Product', entityId: product.id, details: { name: product.name, stock: input.stock } } });
    return apiOk({ product });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    await prisma.product.delete({ where: { id: params.id } });
    await prisma.adminActivityLog.create({ data: { adminId: admin.id, action: 'PRODUCT_DELETE', entity: 'Product', entityId: params.id } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { toCard } from '@/lib/services/catalog';

const include = {
  items: {
    include: {
      product: { include: { category: true, brand: true, images: { orderBy: { sortOrder: 'asc' as const } }, variants: true } },
    },
    orderBy: { createdAt: 'desc' as const },
  },
};

export async function GET() {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const wishlist = await prisma.wishlist.findUnique({ where: { userId: user.id }, include });
    return apiOk({ items: (wishlist?.items ?? []).map((item) => toCard(item.product as Parameters<typeof toCard>[0])) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to save items to your wishlist', 401);
    const { productId } = (await request.json()) as { productId?: string };
    if (!productId) return apiError('Product is required', 400);
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) return apiError('Product not found', 404);
    const wishlist = await prisma.wishlist.upsert({ where: { userId: user.id }, create: { userId: user.id }, update: {} });
    const existing = await prisma.wishlistItem.findUnique({ where: { wishlistId_productId: { wishlistId: wishlist.id, productId } } });
    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return apiOk({ saved: false, message: 'Removed from wishlist' });
    }
    await prisma.wishlistItem.create({ data: { wishlistId: wishlist.id, productId } });
    return apiOk({ saved: true, message: 'Saved to wishlist' }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

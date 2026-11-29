export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { getProductBySlug, getRelatedProducts, toCard } from '@/lib/services/catalog';

export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  try {
    const product = await prisma.product.findFirst({ where: { slug: params.slug, isActive: true } });
    if (!product) return apiError('Product not found', 404);
    const [detail, related] = await Promise.all([getProductBySlug(params.slug), getRelatedProducts(product)]);
    return apiOk({ product: detail, related });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, { params }: { params: { slug: string } }) {
  try {
    const product = await prisma.product.findFirst({ where: { slug: params.slug, isActive: true } });
    if (!product) return apiError('Product not found', 404);
    const { rating, title, body } = (await request.json()) as { rating?: number; title?: string; body?: string };
    if (!rating || rating < 1 || rating > 5 || !body || body.length < 10) {
      return apiError('Please provide a rating and a review of at least 10 characters', 422);
    }
    const user = (await import('@/lib/auth')).requireApiUser();
    const currentUser = await user;
    if (!currentUser) return apiError('Sign in to write a review', 401);
    const review = await prisma.review.upsert({
      where: { productId_userId: { productId: product.id, userId: currentUser.id } },
      update: { rating, title: title || null, body: body.slice(0, 2000), status: 'PENDING' },
      create: { productId: product.id, userId: currentUser.id, rating, title: title || null, body: body.slice(0, 2000) },
    });
    return apiOk({ review, message: 'Thank you. Your review is awaiting moderation.' }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

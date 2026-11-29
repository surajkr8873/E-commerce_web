export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { resolveCart } from '@/lib/cart-context';
import { addToCart, calculateTotals } from '@/lib/services/cart';

export async function DELETE(_request: Request, { params }: { params: { productId: string } }) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const wishlist = await prisma.wishlist.findUnique({ where: { userId: user.id } });
    if (wishlist) await prisma.wishlistItem.deleteMany({ where: { wishlistId: wishlist.id, productId: params.productId } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(_request: Request, { params }: { params: { productId: string } }) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const { cart } = await resolveCart();
    try {
      await addToCart(cart.id, params.productId, 1);
    } catch (error) {
      return apiError(error instanceof Error ? error.message : 'Could not move item', 409);
    }
    const wishlist = await prisma.wishlist.findUnique({ where: { userId: user.id } });
    if (wishlist) await prisma.wishlistItem.deleteMany({ where: { wishlistId: wishlist.id, productId: params.productId } });
    return apiOk({ cart: await calculateTotals(cart.id), message: 'Moved to your bag' });
  } catch (error) {
    return handleApiError(error);
  }
}

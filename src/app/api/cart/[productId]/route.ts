export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { resolveCart } from '@/lib/cart-context';
import { removeCartItem, updateCartItem, calculateTotals } from '@/lib/services/cart';
import { cartUpdateSchema } from '@/lib/validation';

export async function PATCH(request: Request, { params }: { params: { productId: string } }) {
  try {
    const parsed = cartUpdateSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const { cart } = await resolveCart();
    try {
      await updateCartItem(cart.id, params.productId, parsed.data.quantity, parsed.data.variantId);
    } catch (error) {
      return apiError(error instanceof Error ? error.message : 'Could not update cart', 409);
    }
    return apiOk({ cart: await calculateTotals(cart.id) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: { params: { productId: string } }) {
  try {
    const { cart } = await resolveCart();
    const variantId = new URL(request.url).searchParams.get('variantId');
    await removeCartItem(cart.id, params.productId, variantId);
    return apiOk({ cart: await calculateTotals(cart.id) });
  } catch (error) {
    return handleApiError(error);
  }
}

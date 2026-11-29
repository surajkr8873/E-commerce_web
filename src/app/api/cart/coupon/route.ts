export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { resolveCart } from '@/lib/cart-context';
import { applyCoupon, calculateTotals, removeCoupon } from '@/lib/services/cart';
import { couponApplySchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const parsed = couponApplySchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const { cart } = await resolveCart();
    try {
      const totals = await applyCoupon(cart.id, parsed.data.code);
      return apiOk({ cart: totals, message: `${totals.couponCode} applied` });
    } catch (error) {
      return apiError(error instanceof Error ? error.message : 'Invalid coupon', 400);
    }
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    const { cart } = await resolveCart();
    await removeCoupon(cart.id);
    return apiOk({ cart: await calculateTotals(cart.id) });
  } catch (error) {
    return handleApiError(error);
  }
}

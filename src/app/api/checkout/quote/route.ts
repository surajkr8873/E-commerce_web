export const dynamic = 'force-dynamic';

import { apiOk, handleApiError } from '@/lib/api';
import { resolveCart } from '@/lib/cart-context';
import { calculateTotals } from '@/lib/services/cart';
import { checkoutSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const parsed = checkoutSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const { cart } = await resolveCart();
    const totals = await calculateTotals(cart.id, parsed.data.couponCode || null);
    return apiOk({ totals });
  } catch (error) {
    return handleApiError(error);
  }
}

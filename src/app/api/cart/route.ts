export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { resolveCart } from '@/lib/cart-context';
import { addToCart, calculateTotals } from '@/lib/services/cart';
import { z } from 'zod';

const addSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20).default(1),
  variantId: z.string().optional().nullable(),
});

export async function GET() {
  try {
    const { cart } = await resolveCart();
    return apiOk({ cart: await calculateTotals(cart.id) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const parsed = addSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const { cart } = await resolveCart();
    try {
      await addToCart(cart.id, parsed.data.productId, parsed.data.quantity, parsed.data.variantId);
    } catch (error) {
      return apiError(error instanceof Error ? error.message : 'Could not add to cart', 409);
    }
    return apiOk({ cart: await calculateTotals(cart.id), message: 'Added to your bag' }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

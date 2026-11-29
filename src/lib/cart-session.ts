import { cookies } from 'next/headers';
import { CART_COOKIE } from './auth';

/** Guest carts get a cookie in middleware; logged-in carts are keyed by user id. */
export function guestCartId() {
  return cookies().get(CART_COOKIE)?.value;
}

export async function activeCartId(userId?: string | null) {
  const { getOrCreateCart } = await import('./services/cart');
  const cart = await getOrCreateCart(userId ? { userId } : { sessionId: guestCartId() ?? 'anonymous' });
  return cart.id;
}

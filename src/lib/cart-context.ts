import { cookies } from 'next/headers';
import { CART_COOKIE, requireApiUser } from './auth';
import { getOrCreateCart } from './services/cart';

/** Resolves the active cart: a user's persistent cart, or a cookie-keyed guest cart. */
export async function resolveCart() {
  const user = await requireApiUser();
  const sessionId = cookies().get(CART_COOKIE)?.value;
  const cart = await getOrCreateCart(user ? { userId: user.id } : { sessionId: sessionId ?? 'anonymous' });
  return { cart, user, guestCartId: user ? null : sessionId };
}

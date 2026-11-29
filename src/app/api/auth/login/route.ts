export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { cookies } from 'next/headers';
import { CART_COOKIE, createSession, verifyPassword } from '@/lib/auth';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { mergeGuestCart } from '@/lib/services/cart';
import { safeNextPath } from '@/lib/utils';
import { loginSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const burst = rateLimit(`login:ip:${ip}`, 20, 15 * 60 * 1000);
    if (!burst.success) return apiError('Too many attempts. Please try again later.', 429);

    const parsed = loginSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const { email, password, remember } = parsed.data;
    const attempt = rateLimit(`login:${ip}:${email}`, 6, 15 * 60 * 1000);
    if (!attempt.success) return apiError('Too many failed attempts. Please try again later.', 429);

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive || !(await verifyPassword(password, user.passwordHash))) {
      return apiError('Invalid email or password', 401);
    }

    const guestCartId = cookies().get(CART_COOKIE)?.value;
    if (guestCartId) await mergeGuestCart(guestCartId, user.id).catch((error) => console.error('[cart merge]', error));
    await createSession(user.id, Boolean(remember));

    return apiOk({ success: true, redirect: safeNextPath(parsed.data.redirect, user.role === 'ADMIN' ? '/admin' : '/account') });
  } catch (error) {
    return handleApiError(error);
  }
}

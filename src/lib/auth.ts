import { createHmac } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import type { User } from '@prisma/client';
import { prisma } from './prisma';
import { generateToken } from './tokens';
import { hashPassword, hasRole, tokensEqual, verifyPassword } from './auth-utils';

export { hashPassword, hasRole, tokensEqual, verifyPassword };

export const SESSION_COOKIE = 'velmax_session';
export const CART_COOKIE = 'velmax_cart';
const SESSION_SECRET = process.env.SESSION_SECRET ?? 'dev-only-insecure-secret';

const DAY = 24 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
}

export type SafeUser = Omit<User, 'passwordHash'>;

function stripPassword(user: User): SafeUser {
  const { passwordHash: _ignored, ...safe } = user;
  return safe;
}

export async function createSession(userId: string, remember = false) {
  const token = generateToken(32);
  const expiresAt = new Date(Date.now() + (remember ? 30 : 7) * DAY);
  await prisma.session.create({ data: { token: hashToken(token), userId, expiresAt } });
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
  return token;
}

export async function destroySession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { token: hashToken(token) } });
  }
  cookies().delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const token = cookies().get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { token: hashToken(token) },
    include: { user: true },
  });
  if (!session || session.expiresAt < new Date() || !session.user.isActive) return null;
  return stripPassword(session.user);
});

export async function requireUser(redirectPath?: string): Promise<SafeUser> {
  const user = await getCurrentUser();
  if (!user) {
    const target = redirectPath ? `?redirect=${encodeURIComponent(redirectPath)}` : '';
    redirect(`/auth/login${target}`);
  }
  return user;
}

export async function requireAdmin(): Promise<SafeUser> {
  const user = await requireUser('/admin');
  if (user.role !== 'ADMIN') redirect('/?error=unauthorized');
  return user;
}

export async function requireApiUser(): Promise<SafeUser | null> {
  return getCurrentUser();
}

export async function requireApiAdmin(): Promise<SafeUser | null> {
  const user = await getCurrentUser();
  return user?.role === 'ADMIN' ? user : null;
}


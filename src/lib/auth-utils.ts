import { timingSafeEqual } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type { Role } from '@prisma/client';

export function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export function tokensEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

export function hasRole(user: { role: Role } | null, role: Role) {
  return user?.role === role;
}

export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { destroySession, hashPassword } from '@/lib/auth';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { resetPasswordSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`reset:${clientIp(request)}`, 10, 15 * 60 * 1000);
    if (!limit.success) return apiError('Too many attempts. Please try again later.', 429);

    const parsed = resetPasswordSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const record = await prisma.verificationToken.findUnique({ where: { token: parsed.data.token } });
    if (!record || record.type !== 'PASSWORD_RESET' || record.usedAt || record.expiresAt < new Date()) {
      return apiError('This reset link is invalid or has expired', 400);
    }
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(parsed.data.password) } }),
      prisma.verificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
      prisma.session.deleteMany({ where: { userId: record.userId } }),
    ]);
    await destroySession();
    return apiOk({ success: true, message: 'Password updated. Please sign in again.' });
  } catch (error) {
    return handleApiError(error);
  }
}

export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';

export async function POST(request: Request) {
  try {
    const { token } = (await request.json()) as { token?: string };
    if (!token) return apiError('Invalid verification link', 400);
    const record = await prisma.verificationToken.findUnique({ where: { token } });
    if (!record || record.type !== 'EMAIL_VERIFY' || record.usedAt || record.expiresAt < new Date()) {
      return apiError('This verification link is invalid or has expired', 400);
    }
    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { emailVerified: new Date() } }),
      prisma.verificationToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    ]);
    return apiOk({ success: true, message: 'Your email has been verified.' });
  } catch (error) {
    return handleApiError(error);
  }
}

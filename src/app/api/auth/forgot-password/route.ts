export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { emailConfigured, sendPasswordResetEmail } from '@/lib/email';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { generateToken } from '@/lib/tokens';
import { forgotPasswordSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const limit = rateLimit(`forgot:${ip}`, 5, 15 * 60 * 1000);
    if (!limit.success) return apiError('Too many requests. Please try again later.', 429);

    const parsed = forgotPasswordSchema.safeParse(await request.json());
    if (!parsed.success) return apiOk({ success: true, message: 'If that email exists, a reset link has been sent.' });

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    if (user) {
      const token = generateToken(32);
      await prisma.verificationToken.create({
        data: { token, userId: user.id, type: 'PASSWORD_RESET', expiresAt: new Date(Date.now() + 60 * 60 * 1000) },
      });
      const sent = await sendPasswordResetEmail(user.email, token).catch(() => false);
      if (!emailConfigured && process.env.NODE_ENV !== 'production') {
        return apiOk({ success: true, message: 'Email service is not configured.', devResetToken: token });
      }
      if (!sent) return apiOk({ success: true, message: 'Reset link could not be emailed. Please contact support.' });
    }
    return apiOk({ success: true, message: 'If that email exists, a reset link has been sent.' });
  } catch (error) {
    return handleApiError(error);
  }
}

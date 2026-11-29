export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { createSession, hashPassword } from '@/lib/auth';
import { emailConfigured, sendVerificationEmail } from '@/lib/email';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { generateToken } from '@/lib/tokens';
import { signupSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const limit = rateLimit(`signup:${ip}`, 5, 60 * 60 * 1000);
    if (!limit.success) return apiError('Too many attempts. Please try again later.', 429);

    const parsed = signupSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const input = parsed.data;

    if (await prisma.user.findUnique({ where: { email: input.email } })) {
      return apiError('An account with this email already exists', 409);
    }

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        phone: input.phone,
        passwordHash: await hashPassword(input.password),
        role: 'CUSTOMER',
      },
    });
    const token = generateToken(32);
    await prisma.verificationToken.create({
      data: { token, userId: user.id, type: 'EMAIL_VERIFY', expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) },
    });
    const sent = await sendVerificationEmail(user.email, token).catch(() => false);
    await createSession(user.id, false);

    return apiOk(
      {
        success: true,
        emailSent: sent,
        message: sent ? 'Welcome to VELMAX. Please verify your email.' : 'Account created. Email delivery is not configured.',
        // Development convenience only — never returned in production.
        ...(!emailConfigured && process.env.NODE_ENV !== 'production' ? { devVerificationToken: token } : {}),
      },
      201,
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET() {
  return apiError('Method not allowed', 405);
}

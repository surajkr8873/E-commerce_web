export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiOk, handleApiError } from '@/lib/api';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { newsletterSchema } from '@/lib/validation';
import { requireApiUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`newsletter:${clientIp(request)}`, 5, 60 * 60 * 1000);
    if (!limit.success) return apiOk({ success: false, message: 'Too many requests. Please try again later.' });
    const parsed = newsletterSchema.safeParse(await request.json());
    if (!parsed.success) return apiOk({ success: false, message: 'Please enter a valid email address' });
    const user = await requireApiUser();
    await prisma.newsletterSubscriber.upsert({
      where: { email: parsed.data.email },
      update: { isActive: true, userId: user?.id ?? null },
      create: { email: parsed.data.email, userId: user?.id ?? null },
    });
    return apiOk({ success: true, message: 'You are on the list. Welcome to VELMAX.' });
  } catch (error) {
    return handleApiError(error);
  }
}

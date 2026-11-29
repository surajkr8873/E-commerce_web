export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { profileSchema } from '@/lib/validation';

export async function GET() {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
    return apiOk({ user, addresses });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const parsed = profileSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { name: parsed.data.name, phone: parsed.data.phone || null },
      select: { id: true, name: true, email: true, phone: true, role: true, emailVerified: true },
    });
    return apiOk({ user: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

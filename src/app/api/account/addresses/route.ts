export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { addressSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const parsed = addressSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const address = await prisma.address.create({ data: { ...parsed.data, userId: user.id, line2: parsed.data.line2 || null } });
    return apiOk({ address }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

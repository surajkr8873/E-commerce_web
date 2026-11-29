export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const result = await prisma.address.deleteMany({ where: { id: params.id, userId: user.id } });
    if (!result.count) return apiError('Address not found', 404);
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

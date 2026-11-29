export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';

export async function GET() {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    return apiOk({ subscribers: await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' }, take: 500 }) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const id = new URL(request.url).searchParams.get('id');
    if (!id) return apiError('Subscriber id required', 400);
    await prisma.newsletterSubscriber.delete({ where: { id } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

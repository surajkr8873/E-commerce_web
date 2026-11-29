export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await requireApiUser();
    if (!user) return apiOk({ history: [] });
    const history = await prisma.searchHistory.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
      select: { id: true, query: true, createdAt: true },
    });
    return apiOk({ history });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    if (!user) return apiOk({ success: true });
    const { query } = (await request.json()) as { query?: string };
    if (!query?.trim() || query.length > 120) return apiOk({ success: true });
    await prisma.searchHistory.create({ data: { query: query.trim(), userId: user.id } });
    const recent = await prisma.searchHistory.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 30, select: { id: true } });
    if (recent.length > 10) {
      await prisma.searchHistory.deleteMany({ where: { id: { in: recent.slice(10).map((item) => item.id) } } });
    }
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE() {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    await prisma.searchHistory.deleteMany({ where: { userId: user.id } });
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

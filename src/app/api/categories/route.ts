export const dynamic = 'force-dynamic';

import { apiOk, handleApiError } from '@/lib/api';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    return apiOk({
      categories: await prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

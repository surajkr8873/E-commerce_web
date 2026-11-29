export const dynamic = 'force-dynamic';

import { apiOk, handleApiError } from '@/lib/api';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    return apiOk({ brands: await prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: 'asc' } }) });
  } catch (error) {
    return handleApiError(error);
  }
}

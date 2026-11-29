export const dynamic = 'force-dynamic';

import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { z } from 'zod';

const schema = z.object({ isActive: z.boolean() });

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    if (params.id === admin.id) return apiError('You cannot restrict your own account', 400);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const user = await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({ where: { id: params.id }, data: { isActive: parsed.data.isActive } });
      if (!parsed.data.isActive) await tx.session.deleteMany({ where: { userId: params.id } });
      await tx.adminActivityLog.create({ data: { adminId: admin.id, action: parsed.data.isActive ? 'CUSTOMER_UNRESTRICT' : 'CUSTOMER_RESTRICT', entity: 'User', entityId: params.id } });
      return updated;
    });
    return apiOk({ user: { id: user.id, isActive: user.isActive } });
  } catch (error) {
    return handleApiError(error);
  }
}

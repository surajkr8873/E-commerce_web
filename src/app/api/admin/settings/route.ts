export const dynamic = 'force-dynamic';

import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';
import { z } from 'zod';

const schema = z.object({
  key: z.enum(['shipping', 'tax', 'store']),
  value: z.record(z.unknown()),
});

export async function GET() {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const settings = await prisma.setting.findMany();
    return apiOk({ settings: Object.fromEntries(settings.map((s) => [s.key, s.value])) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const value = parsed.data.value as Prisma.InputJsonValue;
    const setting = await prisma.setting.upsert({
      where: { key: parsed.data.key },
      update: { value },
      create: { key: parsed.data.key, value },
    });
    await prisma.adminActivityLog.create({
      data: { adminId: admin.id, action: 'SETTING_UPDATE', entity: 'Setting', entityId: setting.key, details: (setting.value as Prisma.InputJsonValue) ?? {} },
    });
    return apiOk({ setting });
  } catch (error) {
    return handleApiError(error);
  }
}

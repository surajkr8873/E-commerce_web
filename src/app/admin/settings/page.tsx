import { prisma } from '@/lib/prisma';
import { SettingsManager, type SettingsMap } from '@/components/admin/SettingsManager';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await prisma.setting.findMany();
  const initial = Object.fromEntries(settings.map((setting) => [setting.key, setting.value])) as SettingsMap;
  return <SettingsManager initial={initial} />;
}

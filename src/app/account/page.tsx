import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { ProfileForm } from '@/components/account/ProfileForm';

export const dynamic = 'force-dynamic';

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  return (
    <ProfileForm
      user={{
        name: user.name,
        email: user.email,
        phone: user.phone,
        emailVerified: user.emailVerified,
        createdAt: user.createdAt.toISOString(),
      }}
      addresses={addresses.map((address) => ({ ...address, createdAt: address.createdAt.toISOString() }))}
    />
  );
}

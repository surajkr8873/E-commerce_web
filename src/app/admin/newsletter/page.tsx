import { prisma } from '@/lib/prisma';
import { NewsletterManager } from '@/components/admin/NewsletterManager';

export const dynamic = 'force-dynamic';

export default async function AdminNewsletterPage() {
  const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });
  return <NewsletterManager subscribers={subscribers.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() }))} />;
}

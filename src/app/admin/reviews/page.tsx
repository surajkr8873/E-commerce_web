import { prisma } from '@/lib/prisma';
import { ReviewManager } from '@/components/admin/ReviewManager';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({
    include: { user: { select: { name: true, email: true } }, product: { select: { name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  return <ReviewManager reviews={reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }))} />;
}

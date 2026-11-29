import { prisma } from '@/lib/prisma';
import { CouponManager } from '@/components/admin/CouponManager';

export const dynamic = 'force-dynamic';

export default async function AdminCouponsPage() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  return <CouponManager coupons={coupons.map((coupon) => ({
    id: coupon.id,
    code: coupon.code,
    description: coupon.description,
    type: coupon.type,
    value: Number(coupon.value),
    minOrderAmount: Number(coupon.minOrderAmount),
    maxDiscount: coupon.maxDiscount ? Number(coupon.maxDiscount) : null,
    usageLimit: coupon.usageLimit,
    usedCount: coupon.usedCount,
    expiresAt: coupon.expiresAt?.toISOString() ?? null,
    isActive: coupon.isActive,
  }))} />;
}

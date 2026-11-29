export const dynamic = 'force-dynamic';

import { apiOk } from '@/lib/api';
import { paymentConfig } from '@/lib/services/payments';
import { shippingSettings } from '@/lib/services/cart';
import { SITE } from '@/lib/constants';

export async function GET() {
  const shipping = await shippingSettings().catch(() => ({ codEnabled: true, freeThreshold: 49999, fee: 490 }));
  return apiOk({
    payments: {
      razorpay: paymentConfig.razorpay,
      razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? '',
      stripe: paymentConfig.stripe,
      cod: shipping.codEnabled,
    },
    site: { name: SITE.name, tagline: SITE.tagline, email: SITE.email, phone: SITE.phone, address: SITE.address },
  });
}

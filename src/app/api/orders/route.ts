export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { resolveCart } from '@/lib/cart-context';
import { sendOrderEmail } from '@/lib/email';
import { formatPrice } from '@/lib/utils';
import { createOrder, getUserOrders } from '@/lib/services/orders';
import { createRazorpayOrder, createStripeCheckoutSession, paymentConfig } from '@/lib/services/payments';
import { calculateTotals, shippingSettings } from '@/lib/services/cart';
import { checkoutSchema } from '@/lib/validation';

export async function GET() {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to view your orders', 401);
    return apiOk({ orders: await getUserOrders(user.id) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to place an order', 401);
    const parsed = checkoutSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const { cart } = await resolveCart();
    const totals = await calculateTotals(cart.id);
    if (!totals.lines.length) return apiError('Your bag is empty', 400);
    if (totals.total <= 0) return apiError('Invalid order total', 400);

    const settings = await shippingSettings();
    const method = parsed.data.paymentMethod;
    if (method === 'COD' && !settings.codEnabled) return apiError('Cash on delivery is currently unavailable', 400);
    if (method === 'RAZORPAY' && !paymentConfig.razorpay) {
      return apiError('Razorpay is not configured on this deployment. Choose cash on delivery or contact support.', 503);
    }
    if (method === 'STRIPE' && !paymentConfig.stripe) {
      return apiError('Stripe is not configured on this deployment. Choose another payment method.', 503);
    }

    let providerOrderId: string | undefined;
    let providerSessionId: string | undefined;
    let checkoutUrl: string | undefined;
    try {
      if (method === 'RAZORPAY') providerOrderId = await createRazorpayOrder(totals.total, `VELMAX-${user.id.slice(-6)}`);
      if (method === 'STRIPE') {
        const origin = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
        const session = await createStripeCheckoutSession(
          totals.total,
          `VELMAX-${user.id.slice(-6)}`,
          `${origin}/account/orders?payment=stripe&session_id={CHECKOUT_SESSION_ID}`,
          `${origin}/checkout?payment=cancelled`,
          user.email,
        );
        providerSessionId = session.id;
        checkoutUrl = session.url ?? undefined;
      }
    } catch (error) {
      console.error('[velmax:payment-init]', error);
      return apiError('Payment provider is unavailable. Please try again.', 502);
    }

    const order = await createOrder({
      userId: user.id,
      cartId: cart.id,
      address: parsed.data,
      paymentProvider: method,
      providerOrderId,
      providerSessionId,
    });

    await sendOrderEmail(user.email, order.orderNumber, formatPrice(order.total)).catch(() => undefined);
    return apiOk(
      {
        order,
        razorpayKeyId: method === 'RAZORPAY' ? process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID : undefined,
        checkoutUrl,
      },
      201,
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { getOrderForUser } from '@/lib/services/orders';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to view this order', 401);
    const order = await getOrderForUser(params.id, user.id);
    if (!order) return apiError('Order not found', 404);
    return apiOk({ order });
  } catch (error) {
    return handleApiError(error);
  }
}

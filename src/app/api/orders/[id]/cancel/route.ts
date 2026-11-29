export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { requestCancellation } from '@/lib/services/orders';
import { cancellationSchema } from '@/lib/validation';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const parsed = cancellationSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    try {
      const order = await requestCancellation(params.id, user.id, parsed.data.reason);
      return apiOk({ order, message: 'Cancellation requested' });
    } catch (error) {
      return apiError(error instanceof Error ? error.message : 'Could not cancel order', 400);
    }
  } catch (error) {
    return handleApiError(error);
  }
}

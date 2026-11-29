export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiUser } from '@/lib/auth';
import { requestReturn } from '@/lib/services/orders';
import { cancellationSchema } from '@/lib/validation';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await requireApiUser();
    if (!user) return apiError('Sign in to continue', 401);
    const parsed = cancellationSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    try {
      const order = await requestReturn(params.id, user.id, parsed.data.reason);
      return apiOk({ order, message: 'Return requested. Our team will contact you.' });
    } catch (error) {
      return apiError(error instanceof Error ? error.message : 'Could not request return', 400);
    }
  } catch (error) {
    return handleApiError(error);
  }
}

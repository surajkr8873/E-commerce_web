export const dynamic = 'force-dynamic';

import { apiOk, handleApiError } from '@/lib/api';
import { destroySession } from '@/lib/auth';

export async function POST() {
  try {
    await destroySession();
    return apiOk({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

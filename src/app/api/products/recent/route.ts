export const dynamic = 'force-dynamic';

import { apiOk, handleApiError } from '@/lib/api';
import { getRecentlyViewed } from '@/lib/services/catalog';

export async function GET(request: Request) {
  try {
    const ids = (new URL(request.url).searchParams.get('ids') ?? '').split(',').filter(Boolean).slice(0, 8);
    return apiOk({ products: await getRecentlyViewed(ids) });
  } catch (error) {
    return handleApiError(error);
  }
}

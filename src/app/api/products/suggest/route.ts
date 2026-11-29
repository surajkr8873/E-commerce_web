export const dynamic = 'force-dynamic';

import { apiOk, handleApiError } from '@/lib/api';
import { getSuggestions } from '@/lib/services/catalog';

export async function GET(request: Request) {
  try {
    const q = new URL(request.url).searchParams.get('q') ?? '';
    return apiOk({ suggestions: await getSuggestions(q) });
  } catch (error) {
    return handleApiError(error);
  }
}

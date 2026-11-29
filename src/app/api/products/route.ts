export const dynamic = 'force-dynamic';

import { apiOk, handleApiError } from '@/lib/api';
import { queryProducts } from '@/lib/services/catalog';

export async function GET(request: Request) {
  try {
    const params = new URL(request.url).searchParams;
    const result = await queryProducts({
      q: params.get('q') ?? undefined,
      category: params.get('category') ?? undefined,
      brand: params.get('brand') ?? undefined,
      minPrice: params.has('minPrice') ? Number(params.get('minPrice')) : undefined,
      maxPrice: params.has('maxPrice') ? Number(params.get('maxPrice')) : undefined,
      rating: params.has('rating') ? Number(params.get('rating')) : undefined,
      available: params.get('available') === 'true',
      discounted: params.get('discounted') === 'true',
      newArrivals: params.get('newArrivals') === 'true',
      featured: params.get('featured') === 'true',
      bestSeller: params.get('bestSeller') === 'true',
      sort: params.get('sort') ?? undefined,
      page: Number(params.get('page')) || 1,
      limit: Number(params.get('limit')) || 12,
    });
    return apiOk(result);
  } catch (error) {
    return handleApiError(error);
  }
}

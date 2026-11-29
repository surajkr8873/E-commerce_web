export const dynamic = 'force-dynamic';

import { createHash } from 'node:crypto';
import { apiError, apiOk, handleApiError } from '@/lib/api';
import { requireApiAdmin } from '@/lib/auth';

const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

/** Signed direct upload to Cloudinary. Without credentials the endpoint fails clearly — no fake uploads. */
export async function POST(request: Request) {
  try {
    const admin = await requireApiAdmin();
    if (!admin) return apiError('Admin access required', 403);
    if (!cloud || !apiKey || !apiSecret) {
      return apiError('Image upload is not configured. Set Cloudinary environment variables or paste image URLs instead.', 503);
    }
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File)) return apiError('Choose an image file', 400);
    if (file.size > 8 * 1024 * 1024) return apiError('Image must be smaller than 8 MB', 400);
    if (!file.type.startsWith('image/')) return apiError('Only image files are accepted', 400);

    const timestamp = Math.floor(Date.now() / 1000);
    const signature = createHash('sha1').update(`timestamp=${timestamp}${apiSecret}`).digest('hex');
    const body = new FormData();
    body.set('file', new Blob([await file.arrayBuffer()], { type: file.type }), file.name);
    body.set('api_key', apiKey);
    body.set('timestamp', String(timestamp));
    body.set('signature', signature);
    body.set('folder', 'velmax/products');

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: 'POST', body });
    const result = (await response.json()) as { secure_url?: string; public_id?: string; error?: { message?: string } };
    if (!response.ok || !result.secure_url) return apiError(result.error?.message ?? 'Upload failed', 502);
    return apiOk({ url: result.secure_url, publicId: result.public_id }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}

export const dynamic = 'force-dynamic';

import { apiError, apiOk, handleApiError } from '@/lib/api';
import { emailConfigured, sendContactEmail } from '@/lib/email';
import { clientIp, rateLimit } from '@/lib/rate-limit';
import { contactSchema } from '@/lib/validation';

export async function POST(request: Request) {
  try {
    const limit = rateLimit(`contact:${clientIp(request)}`, 3, 60 * 60 * 1000);
    if (!limit.success) return apiError('Too many messages. Please try again later.', 429);
    const parsed = contactSchema.safeParse(await request.json());
    if (!parsed.success) return handleApiError(parsed.error);
    const sent = await sendContactEmail(parsed.data.name, parsed.data.email, parsed.data.subject, parsed.data.message).catch(() => false);
    if (!emailConfigured) {
      return apiOk({ success: false, message: 'Email delivery is not configured on this deployment. Please email us directly.' }, 503);
    }
    if (!sent) return apiError('We could not send your message. Please try again later.', 500);
    return apiOk({ success: true, message: 'Thank you. Our concierge team will be in touch within one business day.' });
  } catch (error) {
    return handleApiError(error);
  }
}

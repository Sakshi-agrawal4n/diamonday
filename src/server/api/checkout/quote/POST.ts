import type { Request, Response } from 'express';
import { buildQuote } from '@/server/services/checkout.service';
import { defaultQuoteDeps } from '@/server/services/checkout.deps';
import { getClientIp, isRateLimited } from '@/server/rate-limit';
import { sendApiError } from '@/server/api-errors';

/**
 * Prices a cart on the server. The client sends items (+ optional coupon code)
 * and gets back authoritative line prices, discount, shipping, GST and total.
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { items, couponCode } = (req.body ?? {}) as { items?: unknown; couponCode?: unknown };

    // Coupon codes are a guessing target – throttle them harder than the rest.
    if (couponCode && isRateLimited('coupon', getClientIp(req), 10, 60_000)) {
      res.status(429).json({ error: 'Too many coupon attempts. Please wait a minute and try again.' });
      return;
    }

    const quote = await buildQuote({ items, couponCode }, defaultQuoteDeps());
    res.json(quote);
  } catch (err) {
    sendApiError(res, err, 'checkout.quote.failed');
  }
}

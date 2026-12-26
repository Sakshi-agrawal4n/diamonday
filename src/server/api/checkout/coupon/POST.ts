import type { Request, Response } from 'express';
import { buildQuote, CheckoutError } from '@/server/services/checkout.service';
import { defaultQuoteDeps } from '@/server/services/checkout.deps';
import { getClientIp, isRateLimited } from '@/server/rate-limit';
import { sendApiError } from '@/server/api-errors';

/**
 * Validates a coupon against the server-priced cart.
 * Kept for API compatibility; the checkout page now uses /api/checkout/quote.
 * The cart is priced on the server – a client-supplied subtotal is not accepted.
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { code, items } = (req.body ?? {}) as { code?: unknown; items?: unknown };
    if (typeof code !== 'string' || !code.trim()) throw new CheckoutError('Coupon code required');

    if (isRateLimited('coupon', getClientIp(req), 10, 60_000)) {
      res.status(429).json({ error: 'Too many coupon attempts. Please wait a minute and try again.' });
      return;
    }

    const quote = await buildQuote({ items, couponCode: code }, defaultQuoteDeps());
    if (!quote.coupon) throw new CheckoutError('Invalid coupon code', 404);
    res.json({ valid: true, coupon: quote.coupon, quote });
  } catch (err) {
    sendApiError(res, err, 'checkout.coupon.failed');
  }
}

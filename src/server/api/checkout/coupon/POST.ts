import type { Request, Response } from 'express';
import { validateCoupon, QuoteError } from '@/server/services/checkout-quote.service';

/**
 * Checks a coupon code. Informational only: the amount actually charged is always
 * recomputed server-side by quoteCart, so the client-sent subtotal can't affect it.
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { code, subtotal } = (req.body ?? {}) as { code?: string; subtotal?: number };
    if (!code) { res.status(400).json({ error: 'Coupon code required' }); return; }
    const coupon = await validateCoupon(code, Math.max(0, Number(subtotal) || 0));
    res.json({ valid: true, coupon });
  } catch (err) {
    if (err instanceof QuoteError) { res.status(err.status).json({ error: err.message }); return; }
    console.error('coupon check failed', err);
    res.status(500).json({ error: 'Could not check this coupon. Please try again.' });
  }
}

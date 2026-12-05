import type { Request, Response } from 'express';
import { quoteCart, QuoteError } from '@/server/services/checkout-quote.service';

/** Prices a cart server-side. Body: { items: [{ productSlug, goldPurity, goldColour, size, quantity }], couponCode? } */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { items, couponCode } = (req.body ?? {}) as { items?: unknown; couponCode?: string };
    res.json(await quoteCart(items, couponCode));
  } catch (err) {
    if (err instanceof QuoteError) { res.status(err.status).json({ error: err.message }); return; }
    console.error('checkout quote failed', err);
    res.status(500).json({ error: 'Could not price your cart. Please try again.' });
  }
}

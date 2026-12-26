import type { Request, Response } from 'express';
import { getSecret } from '#airo/secrets';
import { getSessionUser } from '@/server/session';
import {
  buildQuote,
  CheckoutError,
  generateOrderNumber,
  signSnapshot,
  SNAPSHOT_TTL_MS,
  validateAddress,
  validateEmail,
  type CheckoutSnapshot,
} from '@/server/services/checkout.service';
import { defaultQuoteDeps } from '@/server/services/checkout.deps';
import { getClientIp, isRateLimited } from '@/server/rate-limit';
import { sendApiError } from '@/server/api-errors';

/**
 * Step 2 of checkout: create the Razorpay order.
 *
 * The amount is computed HERE from the cart, never taken from the browser.
 * The response includes a signed snapshot token (items, prices, address,
 * totals) bound to the Razorpay order id; /api/checkout/verify builds the
 * order from that token only.
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    if (isRateLimited('checkout-create', getClientIp(req), 15, 60_000)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a minute and try again.' });
      return;
    }

    const keyId = getSecret('RAZORPAY_KEY_ID');
    const keySecret = getSecret('RAZORPAY_KEY_SECRET');
    if (!keyId || !keySecret) {
      console.error('checkout.razorpay.not-configured');
      res.status(503).json({ error: 'Online payments are temporarily unavailable. Please try again later.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const shippingAddress = validateAddress(body.shippingAddress);

    const user = await getSessionUser(req);
    const guestEmail = user ? undefined : validateEmail(body.guestEmail);
    if (!user && !guestEmail) throw new CheckoutError('Please enter your email for order updates');

    const quote = await buildQuote({ items: body.items, couponCode: body.couponCode }, defaultQuoteDeps());
    const amountPaise = quote.total * 100;
    if (amountPaise < 100) throw new CheckoutError('Order total is too low to process');

    const orderNumber = generateOrderNumber();
    const credentials = Buffer.from(`${String(keyId)}:${String(keySecret)}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${credentials}` },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderNumber,
        notes: { orderNumber },
      }),
    });
    if (!rzpRes.ok) {
      console.error('checkout.razorpay.order-failed', { status: rzpRes.status });
      res.status(502).json({ error: 'Could not start the payment. Please try again.' });
      return;
    }
    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };

    const notes = typeof body.notes === 'string' ? body.notes.trim().slice(0, 500) : '';
    const snapshot: CheckoutSnapshot = {
      v: 1,
      rzpOrderId: rzpOrder.id,
      orderNumber,
      exp: Date.now() + SNAPSHOT_TTL_MS,
      lines: quote.lines,
      subtotal: quote.subtotal,
      discount: quote.discount,
      shipping: quote.shipping,
      gstIncluded: quote.gstIncluded,
      total: quote.total,
      couponId: quote.coupon?.id,
      couponCode: quote.coupon?.code,
      shippingAddress,
      guestEmail,
      notes: notes || undefined,
    };

    res.json({
      orderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId: String(keyId),
      orderNumber,
      total: quote.total,
      token: signSnapshot(snapshot, String(keySecret)),
    });
  } catch (err) {
    sendApiError(res, err, 'checkout.razorpay.failed');
  }
}

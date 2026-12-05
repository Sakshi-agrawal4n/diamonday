import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import { getSecret } from '#airo/secrets';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import { getAuth } from '@/lib/auth/auth.ts';
import { quoteCart, QuoteError } from '@/server/services/checkout-quote.service';

type ShippingAddress = {
  fullName: string; phone: string; line1: string; line2?: string;
  city: string; state: string; pincode: string; country: string;
};

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `DM${y}${m}${d}${crypto.randomInt(100000, 1000000)}`;
}

function cleanAddress(raw: unknown): ShippingAddress | null {
  const a = (raw ?? {}) as Record<string, unknown>;
  const str = (k: string, max = 200) => (typeof a[k] === 'string' ? (a[k] as string).trim().slice(0, max) : '');
  const addr: ShippingAddress = {
    fullName: str('fullName'), phone: str('phone', 20), line1: str('line1'), line2: str('line2') || undefined,
    city: str('city', 100), state: str('state', 100), pincode: str('pincode', 10), country: str('country', 60) || 'India',
  };
  const required: (keyof ShippingAddress)[] = ['fullName', 'phone', 'line1', 'city', 'state', 'pincode'];
  return required.every((k) => addr[k]) ? addr : null;
}

/**
 * Starts a payment. The amount is NEVER taken from the client: the cart is priced
 * server-side (quoteCart), a pending order is stored with those amounts, and a
 * Razorpay order is created for exactly that total. /api/checkout/verify later
 * confirms the payment against this stored order.
 *
 * Body: { items, couponCode?, shippingAddress, guestEmail?, notes? }
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const keyId = getSecret('RAZORPAY_KEY_ID');
    const keySecret = getSecret('RAZORPAY_KEY_SECRET');
    if (!keyId || !keySecret) {
      res.status(503).json({ error: 'Payment gateway not configured. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.' });
      return;
    }

    const body = (req.body ?? {}) as { items?: unknown; couponCode?: string; shippingAddress?: unknown; guestEmail?: string; notes?: string };
    const shippingAddress = cleanAddress(body.shippingAddress);
    if (!shippingAddress) { res.status(400).json({ error: 'Please fill all required address fields' }); return; }

    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers }).catch(() => null);
    const userId = session?.user?.id ?? null;
    const guestEmail = userId ? null : (body.guestEmail ?? '').trim().slice(0, 255);
    if (!userId && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail ?? '')) {
      res.status(400).json({ error: 'Please enter a valid email for order updates' }); return;
    }

    const quote = await quoteCart(body.items, body.couponCode);
    const amountPaise = Math.round(quote.total * 100);
    const orderNumber = generateOrderNumber();

    const credentials = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Basic ${credentials}` },
      body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt: orderNumber }),
    });
    if (!rzpRes.ok) {
      const err = await rzpRes.json().catch(() => ({}));
      res.status(400).json({ error: err.error?.description ?? 'Razorpay error' }); return;
    }
    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };

    await db!.insert(orders).values({
      orderNumber,
      userId,
      guestEmail,
      status: 'pending',
      paymentStatus: 'pending',
      razorpayOrderId: rzpOrder.id,
      couponId: quote.coupon?.id ?? null,
      discountAmount: String(quote.discount),
      subtotal: String(quote.subtotal),
      shippingAmount: String(quote.shipping),
      gstAmount: String(quote.gstIncluded),
      totalAmount: String(quote.total),
      shippingAddress,
      items: quote.lines.map(({ lineTotal: _lineTotal, categorySlug: _cat, ...line }) => line),
      notes: body.notes?.trim().slice(0, 1000) || null,
    });

    res.json({ orderId: rzpOrder.id, amount: rzpOrder.amount, currency: rzpOrder.currency, keyId, quote });
  } catch (err) {
    if (err instanceof QuoteError) { res.status(err.status).json({ error: err.message }); return; }
    console.error('checkout start failed', err);
    res.status(500).json({ error: 'Could not start payment. Please try again.' });
  }
}

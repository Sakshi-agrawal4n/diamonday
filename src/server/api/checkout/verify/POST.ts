import type { Request, Response } from 'express';
import { eq, sql } from 'drizzle-orm';
import { getSecret } from '#airo/secrets';
import { db } from '@/server/db/client';
import { orders, coupons } from '@/server/db/schema';
import { getSessionUser } from '@/server/session';
import { isValidRazorpaySignature, verifySnapshot } from '@/server/services/checkout.service';
import { getClientIp, isRateLimited } from '@/server/rate-limit';
import { sendApiError } from '@/server/api-errors';

/**
 * Step 3 of checkout: confirm payment and create the order.
 *
 * Two independent checks must pass:
 *  1. Razorpay's HMAC signature over `order_id|payment_id` (proves a real payment
 *     for that Razorpay order; the order's amount was fixed by the server).
 *  2. The signed snapshot token (proves what was bought and the price, and that it
 *     was issued for that same Razorpay order).
 * The order is written from the snapshot – never from client-supplied totals.
 * The endpoint is idempotent: replaying the same payment returns the same order.
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    if (isRateLimited('checkout-verify', getClientIp(req), 20, 60_000)) {
      res.status(429).json({ error: 'Too many attempts. Please wait a minute and try again.' });
      return;
    }

    const keySecret = getSecret('RAZORPAY_KEY_SECRET');
    if (!keySecret) {
      res.status(503).json({ error: 'Payment gateway not configured' });
      return;
    }
    const secret = String(keySecret);

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, checkoutToken } = (req.body ?? {}) as Record<string, unknown>;
    if (
      typeof razorpay_order_id !== 'string' ||
      typeof razorpay_payment_id !== 'string' ||
      typeof razorpay_signature !== 'string'
    ) {
      res.status(400).json({ error: 'Payment verification failed' });
      return;
    }

    if (!isValidRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature, secret)) {
      res.status(400).json({ error: 'Payment verification failed' });
      return;
    }

    const snapshot = verifySnapshot(checkoutToken, secret);
    if (!snapshot || snapshot.rzpOrderId !== razorpay_order_id) {
      // Signature is valid but we cannot tie it to a cart. Do not create an order from guesses.
      console.error('checkout.verify.bad-snapshot', { rzpOrderId: razorpay_order_id });
      res.status(400).json({
        error: 'We received your payment but could not confirm the order. Please contact support with your payment ID: ' + razorpay_payment_id,
      });
      return;
    }

    // Idempotency: this payment may already have produced an order.
    const [existing] = await db.select({ orderNumber: orders.orderNumber }).from(orders).where(eq(orders.paymentId, razorpay_payment_id));
    if (existing) {
      res.json({ success: true, orderNumber: existing.orderNumber });
      return;
    }

    const userId = (await getSessionUser(req))?.id ?? null;

    const orderNotes = [
      snapshot.notes,
      snapshot.couponCode ? `Coupon ${snapshot.couponCode} (−₹${snapshot.discount})` : undefined,
    ].filter(Boolean).join(' | ') || null;

    try {
      await db.insert(orders).values({
        orderNumber: snapshot.orderNumber,
        userId,
        guestEmail: userId ? null : (snapshot.guestEmail ?? null),
        status: 'confirmed',
        paymentStatus: 'paid',
        paymentId: razorpay_payment_id,
        subtotal: String(snapshot.subtotal),
        shippingAmount: String(snapshot.shipping),
        gstAmount: String(snapshot.gstIncluded),
        totalAmount: String(snapshot.total),
        shippingAddress: snapshot.shippingAddress,
        items: snapshot.lines.map((l) => ({
          productSlug: l.productSlug,
          productName: l.productName,
          image: l.image,
          basePrice: l.unitPrice, // server-computed, GST-inclusive unit price
          goldPurity: l.goldPurity,
          goldColour: l.goldColour,
          size: l.size,
          quantity: l.quantity,
        })),
        notes: orderNotes,
      });
    } catch (err) {
      // A concurrent request with the same snapshot won the race – that is fine.
      if ((err as { code?: string } | null)?.code === 'ER_DUP_ENTRY') {
        const [dup] = await db.select({ orderNumber: orders.orderNumber }).from(orders).where(eq(orders.orderNumber, snapshot.orderNumber));
        if (dup) {
          res.json({ success: true, orderNumber: dup.orderNumber });
          return;
        }
      }
      throw err;
    }

    if (snapshot.couponId) {
      await db.update(coupons).set({ usageCount: sql`COALESCE(${coupons.usageCount}, 0) + 1` }).where(eq(coupons.id, snapshot.couponId));
    }

    res.json({ success: true, orderNumber: snapshot.orderNumber });
  } catch (err) {
    sendApiError(res, err, 'checkout.verify.failed');
  }
}

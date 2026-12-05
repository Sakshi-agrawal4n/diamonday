import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import { getSecret } from '#airo/secrets';
import { db } from '@/server/db/client';
import { orders, coupons } from '@/server/db/schema';
import { and, eq, sql } from 'drizzle-orm';

function safeEqualHex(a: string, b: string): boolean {
  const ab = Buffer.from(a, 'utf8');
  const bb = Buffer.from(b, 'utf8');
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/**
 * Confirms a Razorpay payment for an order created by /api/checkout/razorpay.
 * Only the Razorpay ids + signature are accepted from the client; items and
 * amounts come from the pending order stored server-side, whose total is the
 * amount the Razorpay order was created for. Safe to call twice (idempotent).
 *
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 */
export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const keySecret = getSecret('RAZORPAY_KEY_SECRET');
    if (!keySecret) { res.status(503).json({ error: 'Payment gateway not configured' }); return; }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = (req.body ?? {}) as Record<string, unknown>;
    if (typeof razorpay_order_id !== 'string' || typeof razorpay_payment_id !== 'string' || typeof razorpay_signature !== 'string') {
      res.status(400).json({ error: 'Payment verification failed' }); return;
    }

    const expectedSig = crypto.createHmac('sha256', String(keySecret))
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest('hex');
    if (!safeEqualHex(expectedSig, razorpay_signature)) {
      res.status(400).json({ error: 'Payment verification failed' }); return;
    }

    const [order] = await db!.select().from(orders).where(eq(orders.razorpayOrderId, razorpay_order_id));
    if (!order) { res.status(404).json({ error: 'Order not found. Please contact support with your payment ID.' }); return; }

    if (order.paymentStatus === 'paid') {
      res.json({ success: true, orderNumber: order.orderNumber }); return;
    }

    // Only the request that flips pending -> paid counts the coupon use
    const [result] = await db!.update(orders)
      .set({ status: 'confirmed', paymentStatus: 'paid', paymentId: razorpay_payment_id })
      .where(and(eq(orders.id, order.id), eq(orders.paymentStatus, 'pending')));
    if (result.affectedRows > 0 && order.couponId) {
      await db!.update(coupons).set({ usageCount: sql`usage_count + 1` }).where(eq(coupons.id, order.couponId));
    }

    res.json({ success: true, orderNumber: order.orderNumber });
  } catch (err) {
    console.error('payment verify failed', err);
    res.status(500).json({ error: 'Payment verification failed. Please contact support.' });
  }
}

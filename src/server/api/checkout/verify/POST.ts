import type { Request, Response } from 'express';
import crypto from 'node:crypto';
import { getSecret } from '#airo/secrets';
import { db } from '@/server/db/client';
import { orders, coupons } from '@/server/db/schema';
import { eq, sql } from 'drizzle-orm';
import { getAuth } from '@/lib/auth/auth.ts';

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000) + 1000;
  return `DM${y}${m}${d}${rand}`;
}

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const keySecret = getSecret('RAZORPAY_KEY_SECRET');
    if (!keySecret) { res.status(503).json({ error: 'Payment gateway not configured' }); return; }

    const {
      razorpay_order_id, razorpay_payment_id, razorpay_signature,
      orderData,
    } = req.body as {
      razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string;
      orderData: {
        items: Array<{ productSlug: string; productName: string; image: string; basePrice: number; goldPurity: string; goldColour: string; size?: string; quantity: number }>;
        shippingAddress: { fullName: string; phone: string; line1: string; line2?: string; city: string; state: string; pincode: string; country: string };
        subtotal: number; shippingAmount: number; gstAmount: number; totalAmount: number;
        couponId?: number; couponCode?: string; discountAmount?: number;
        notes?: string; guestEmail?: string;
      };
    };

    // Verify signature
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSig = crypto.createHmac('sha256', String(keySecret)).update(body).digest('hex');
    if (expectedSig !== razorpay_signature) {
      res.status(400).json({ error: 'Payment verification failed' }); return;
    }

    // Get session user if logged in
    const session = await getAuth().api.getSession({ headers: req.headers as unknown as Headers }).catch(() => null);
    const userId = session?.user?.id ?? null;

    // Create order in DB
    const orderNumber = generateOrderNumber();
    await db!.insert(orders).values({
      orderNumber,
      userId,
      guestEmail: userId ? null : (orderData.guestEmail ?? null),
      status: 'confirmed',
      paymentStatus: 'paid',
      paymentId: razorpay_payment_id,
      subtotal: String(orderData.subtotal),
      shippingAmount: String(orderData.shippingAmount),
      gstAmount: String(orderData.gstAmount),
      totalAmount: String(orderData.totalAmount),
      shippingAddress: orderData.shippingAddress,
      items: orderData.items,
      notes: orderData.notes ?? null,
    });

    // Increment coupon usage
    if (orderData.couponId) {
      await db!.update(coupons).set({ usageCount: sql`usage_count + 1` }).where(eq(coupons.id, orderData.couponId));
    }

    res.json({ success: true, orderNumber });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}

import type { Request, Response } from 'express';
import { db } from '@/server/db/client';
import { coupons } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { code, subtotal } = req.body as { code: string; subtotal: number };
    if (!code) { res.status(400).json({ error: 'Coupon code required' }); return; }

    const [coupon] = await db!.select().from(coupons).where(eq(coupons.code, code.toUpperCase().trim()));
    if (!coupon) { res.status(404).json({ error: 'Invalid coupon code' }); return; }
    if (!coupon.isActive) { res.status(400).json({ error: 'This coupon is no longer active' }); return; }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) { res.status(400).json({ error: 'This coupon has expired' }); return; }
    if (coupon.usageLimit && (coupon.usageCount ?? 0) >= coupon.usageLimit) { res.status(400).json({ error: 'Coupon usage limit reached' }); return; }
    if (coupon.minOrderAmount && subtotal < parseFloat(String(coupon.minOrderAmount))) {
      res.status(400).json({ error: `Minimum order amount ₹${coupon.minOrderAmount} required` }); return;
    }

    let discount = 0;
    if (coupon.type === 'percent') {
      discount = (subtotal * parseFloat(String(coupon.value))) / 100;
      if (coupon.maxDiscount) discount = Math.min(discount, parseFloat(String(coupon.maxDiscount)));
    } else if (coupon.type === 'flat') {
      discount = parseFloat(String(coupon.value));
    } else if (coupon.type === 'free_shipping') {
      discount = 0; // handled on frontend
    }

    res.json({ valid: true, coupon: { id: coupon.id, code: coupon.code, type: coupon.type, value: coupon.value, discount: Math.round(discount) } });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
}

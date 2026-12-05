import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { coupons } from '@/server/db/schema';

export default [requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { code, description, type, value, minOrderAmount, maxDiscount, usageLimit, expiresAt } = req.body;
  if (!code || !type || !value) { res.status(400).json({ error: 'code, type, value required' }); return; }
  const [result] = await db.insert(coupons).values({
    code: code.toUpperCase(), description, type, value,
    minOrderAmount: minOrderAmount || '0', maxDiscount: maxDiscount || null,
    usageLimit: usageLimit || null, expiresAt: expiresAt ? new Date(expiresAt) : null,
  });
  res.status(201).json({ id: result.insertId });
}];

import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { coupons } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const updates = req.body;
  delete updates.id; delete updates.createdAt; delete updates.usageCount;
  if (updates.code) updates.code = updates.code.toUpperCase();
  await db.update(coupons).set(updates).where(eq(coupons.id, parseInt(req.params.id)));
  res.json({ ok: true });
}];

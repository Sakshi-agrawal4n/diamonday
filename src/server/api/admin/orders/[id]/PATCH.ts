import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const { status, paymentStatus, notes } = req.body;
  const updates: Record<string, unknown> = {};
  if (status) updates.status = status;
  if (paymentStatus) updates.paymentStatus = paymentStatus;
  if (notes !== undefined) updates.notes = notes;
  await db.update(orders).set(updates).where(eq(orders.id, parseInt(req.params.id)));
  res.json({ ok: true });
}];

import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { products } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const id = parseInt(req.params.id);
  const updates = req.body;
  delete updates.id; delete updates.createdAt;
  await db.update(products).set(updates).where(eq(products.id, id));
  res.json({ ok: true });
}];

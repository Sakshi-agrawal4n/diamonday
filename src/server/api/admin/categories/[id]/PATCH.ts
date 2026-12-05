import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { categories } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const updates = req.body;
  delete updates.id; delete updates.createdAt;
  await db.update(categories).set(updates).where(eq(categories.id, parseInt(req.params.id)));
  res.json({ ok: true });
}];

import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { banners } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const updates = req.body;
  delete updates.id; delete updates.createdAt;
  await db.update(banners).set(updates).where(eq(banners.id, parseInt(req.params.id)));
  res.json({ ok: true });
}];

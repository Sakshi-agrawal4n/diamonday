import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { user } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const { isAdmin } = req.body;
  await db.update(user).set({ isAdmin: !!isAdmin }).where(eq(user.id, req.params.id));
  res.json({ ok: true });
}];

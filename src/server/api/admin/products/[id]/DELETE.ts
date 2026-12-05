import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { products } from '@/server/db/schema';
import { eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  await db.delete(products).where(eq(products.id, parseInt(req.params.id)));
  res.json({ ok: true });
}];

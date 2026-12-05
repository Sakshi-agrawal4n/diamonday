import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { coupons } from '@/server/db/schema';
import { desc } from 'drizzle-orm';

export default [requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  const rows = await db.select().from(coupons).orderBy(desc(coupons.createdAt));
  res.json(rows);
}];

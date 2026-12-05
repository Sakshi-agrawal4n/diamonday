import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { orders } from '@/server/db/schema';
import { desc, eq } from 'drizzle-orm';

export default [requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { status, page = '1', limit = '20' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const rows = await db.select().from(orders)
    .where(status ? eq(orders.status, status) : undefined)
    .orderBy(desc(orders.createdAt)).limit(parseInt(limit)).offset(offset);
  res.json(rows);
}];

import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { categories } from '@/server/db/schema';
import { asc } from 'drizzle-orm';

export default [requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  const rows = await db.select().from(categories).orderBy(asc(categories.displayOrder));
  res.json(rows);
}];

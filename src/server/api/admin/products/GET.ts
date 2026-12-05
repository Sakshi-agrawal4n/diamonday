import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { products } from '@/server/db/schema';
import { desc, like, eq, and } from 'drizzle-orm';

export default [requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { search, category, page = '1', limit = '20' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const conditions = [];
  if (search) conditions.push(like(products.name, `%${search}%`));
  if (category) conditions.push(eq(products.categorySlug, category));
  const rows = await db.select().from(products)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(products.createdAt))
    .limit(parseInt(limit)).offset(offset);
  res.json(rows);
}];

import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { user } from '@/server/db/schema';
import { desc, like } from 'drizzle-orm';

export default [requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { search, page = '1', limit = '20' } = req.query as Record<string, string>;
  const offset = (parseInt(page) - 1) * parseInt(limit);
  const rows = await db.select({ id: user.id, name: user.name, email: user.email, isAdmin: user.isAdmin, createdAt: user.createdAt })
    .from(user)
    .where(search ? like(user.email, `%${search}%`) : undefined)
    .orderBy(desc(user.createdAt)).limit(parseInt(limit)).offset(offset);
  res.json(rows);
}];

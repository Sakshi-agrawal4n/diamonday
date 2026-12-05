import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { pricingConfig } from '@/server/db/schema';

export default [requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  const rows = await db.select().from(pricingConfig);
  res.json(rows);
}];

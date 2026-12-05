import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { pricingConfig } from '@/server/db/schema';

export default [requireAdmin, async (_req: Request, res: Response): Promise<void> => {
  const updates: Array<{ key: string; value: string; label?: string }> = _req.body;
  if (!Array.isArray(updates)) { res.status(400).json({ error: 'Array of {key,value} required' }); return; }
  for (const u of updates) {
    await db.insert(pricingConfig).values({ key: u.key, value: u.value, label: u.label })
      .onDuplicateKeyUpdate({ set: { value: u.value } });
  }
  res.json({ ok: true });
}];

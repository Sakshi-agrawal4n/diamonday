import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { banners } from '@/server/db/schema';

export default [requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const { title, subtitle, ctaText, ctaLink, image, placement, displayOrder } = req.body;
  if (!title) { res.status(400).json({ error: 'title required' }); return; }
  const [result] = await db.insert(banners).values({ title, subtitle, ctaText, ctaLink, image, placement: placement || 'hero', displayOrder: displayOrder || 0 });
  res.status(201).json({ id: result.insertId });
}];

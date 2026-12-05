import type { Request, Response } from 'express';
import { db } from '../../../db/client.js';
import { products } from '../../../db/schema.js';
import { eq } from 'drizzle-orm';

export default async function handler(req: Request<{ slug: string }>, res: Response) {
  try {
    const { slug } = req.params;
    const rows = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product', message: String(error) });
  }
}

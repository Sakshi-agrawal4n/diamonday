import type { Request, Response } from 'express';
import { db } from '../../db/client.js';
import { categories } from '../../db/schema.js';
import { eq, asc } from 'drizzle-orm';
import { sendApiError } from '@/server/api-errors';

export default async function handler(_req: Request, res: Response) {
  try {
    const rows = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.displayOrder));
    res.json(rows);
  } catch (error) {
    sendApiError(res, error, 'categories.get.failed');
  }
}

import type { Request, Response } from 'express';
import { getGoldRates } from '@/server/services/gold-rate.service';

export default async function handler(_req: Request, res: Response): Promise<void> {
  try {
    const rates = await getGoldRates();
    res.json(rates);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch gold rates', message: String(error) });
  }
}

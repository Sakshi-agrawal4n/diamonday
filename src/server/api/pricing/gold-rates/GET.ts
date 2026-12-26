import type { Request, Response } from 'express';
import { getGoldRates } from '@/server/services/gold-rate.service';
import { sendApiError } from '@/server/api-errors';

export default async function handler(_req: Request, res: Response): Promise<void> {
  try {
    const rates = await getGoldRates();
    res.json(rates);
  } catch (error) {
    sendApiError(res, error, 'pricing.gold-rates.get.failed');
  }
}

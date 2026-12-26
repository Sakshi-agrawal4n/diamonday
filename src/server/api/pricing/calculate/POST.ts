import type { Request, Response } from 'express';
import { getGoldRates } from '@/server/services/gold-rate.service';
import { calculatePrice } from '@/server/services/pricing-calculator.service';
import { sendApiError } from '@/server/api-errors';

export default async function handler(req: Request, res: Response): Promise<void> {
  try {
    const { metalWeight, goldPurity, diamondCarat, gemstoneCarat, basePrice } = req.body as {
      metalWeight?: number; goldPurity?: string; diamondCarat?: number;
      gemstoneCarat?: number; basePrice?: number;
    };

    const rates = await getGoldRates();
    const result = await calculatePrice(
      { metalWeight, goldPurity, diamondCarat, gemstoneCarat, basePrice },
      rates,
    );
    res.json({ ...result, rates });
  } catch (error) {
    sendApiError(res, error, 'pricing.calculate.post.failed');
  }
}

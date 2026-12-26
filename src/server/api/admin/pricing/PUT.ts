import type { Request, Response } from 'express';
import { requireAdmin } from '@/server/admin-middleware';
import { db } from '@/server/db/client';
import { pricingConfig } from '@/server/db/schema';
import { invalidatePricingConfigCache } from '@/server/services/pricing-calculator.service';
import { invalidateGoldRateCache } from '@/server/services/gold-rate.service';

// Only these keys are editable, and each must be a sane number. A typo such as
// "abc" would otherwise be parsed as 0 and silently price jewellery at ₹0.
const NUMERIC_KEYS: Record<string, { min: number; max: number }> = {
  gold_rate_22k: { min: 1, max: 1_000_000 },
  gold_rate_18k: { min: 1, max: 1_000_000 },
  gold_rate_14k: { min: 1, max: 1_000_000 },
  diamond_rate_per_carat: { min: 0, max: 100_000_000 },
  gemstone_rate_per_carat: { min: 0, max: 100_000_000 },
  making_charges_percent: { min: 0, max: 100 },
  wastage_percent: { min: 0, max: 100 },
  gst_percent: { min: 0, max: 100 },
};

export default [requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const updates: unknown = req.body;
  if (!Array.isArray(updates) || updates.length === 0) {
    res.status(400).json({ error: 'Array of {key,value} required' });
    return;
  }

  const clean: Array<{ key: string; value: string; label?: string }> = [];
  for (const u of updates as Array<{ key?: unknown; value?: unknown; label?: unknown }>) {
    const key = typeof u?.key === 'string' ? u.key : '';
    const rule = NUMERIC_KEYS[key];
    if (!rule) { res.status(400).json({ error: `Unknown pricing setting: ${key.slice(0, 50)}` }); return; }
    const num = Number(u.value);
    if (u.value === '' || u.value === null || !Number.isFinite(num) || num < rule.min || num > rule.max) {
      res.status(400).json({ error: `${key} must be a number between ${rule.min} and ${rule.max}` });
      return;
    }
    clean.push({ key, value: String(num), label: typeof u.label === 'string' ? u.label.slice(0, 255) : undefined });
  }

  for (const u of clean) {
    await db.insert(pricingConfig).values({ key: u.key, value: u.value, label: u.label })
      .onDuplicateKeyUpdate({ set: { value: u.value } });
  }

  // Make the new values take effect immediately instead of after the cache TTL.
  invalidatePricingConfigCache();
  invalidateGoldRateCache();
  res.json({ ok: true });
}];

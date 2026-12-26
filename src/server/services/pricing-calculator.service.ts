import type { GoldRates } from './gold-rate.service';
import { db } from '@/server/db/client';
import { pricingConfig } from '@/server/db/schema';

export interface PricingParams {
  metalWeight?: number | null;   // grams
  goldPurity?: string | null;    // '22K' | '18K' | '14K'
  diamondCarat?: number | null;
  gemstoneCarat?: number | null;
  basePrice?: number | null;     // fallback if no metal weight
}

export interface CalculatedPrice {
  displayPrice: number;
  originalPrice: number | null;
  breakdown: {
    goldValue: number;
    diamondValue: number;
    gemstoneValue: number;
    makingCharges: number;
    gst: number;
  };
  goldRateUsed: number;
  isLive: boolean;
}

let configCache: Record<string, number> | null = null;
let configCachedAt = 0;
const CONFIG_TTL = 5 * 60 * 1000; // 5 min

async function getPricingConfig(): Promise<Record<string, number>> {
  if (configCache && Date.now() - configCachedAt < CONFIG_TTL) return configCache;
  const rows = await db.select().from(pricingConfig);
  const map: Record<string, number> = {};
  rows.forEach((r) => { map[r.key] = parseFloat(r.value) || 0; });
  configCache = map;
  configCachedAt = Date.now();
  return map;
}

export function invalidatePricingConfigCache(): void {
  configCache = null;
}

/** GST % that is already included in displayed prices (admin-editable, default 3). */
export async function getGstPercent(): Promise<number> {
  const config = await getPricingConfig();
  return config['gst_percent'] ?? 3;
}

export async function calculatePrice(params: PricingParams, rates: GoldRates): Promise<CalculatedPrice> {
  const config = await getPricingConfig();

  const makingPct = (config['making_charges_percent'] ?? 12) / 100;
  const wastagePct = (config['wastage_percent'] ?? 5) / 100;
  const gstPct = (config['gst_percent'] ?? 3) / 100;
  const diamondRatePerCarat = config['diamond_rate_per_carat'] ?? 25000;
  const gemstoneRatePerCarat = config['gemstone_rate_per_carat'] ?? 3000;

  // Pick gold rate by purity
  const purity = (params.goldPurity ?? '18K').toUpperCase();
  let goldRate: number;
  if (purity.startsWith('22')) goldRate = rates.rate22k;
  else if (purity.startsWith('14')) goldRate = rates.rate14k;
  else goldRate = rates.rate18k; // default 18K

  const metalWeight = params.metalWeight ?? 0;
  const diamondCarat = params.diamondCarat ?? 0;
  const gemstoneCarat = params.gemstoneCarat ?? 0;

  // If we have metal weight, calculate dynamically
  if (metalWeight > 0) {
    const goldValue = metalWeight * goldRate;
    const makingAndWastage = goldValue * (makingPct + wastagePct);
    const diamondValue = diamondCarat * diamondRatePerCarat;
    const gemstoneValue = gemstoneCarat * gemstoneRatePerCarat;
    const preGst = goldValue + makingAndWastage + diamondValue + gemstoneValue;
    const gst = preGst * gstPct;
    const total = Math.round(preGst + gst);

    return {
      displayPrice: total,
      originalPrice: Math.round(total * 1.15), // ~15% markup as "original"
      breakdown: {
        goldValue: Math.round(goldValue),
        diamondValue: Math.round(diamondValue),
        gemstoneValue: Math.round(gemstoneValue),
        makingCharges: Math.round(makingAndWastage),
        gst: Math.round(gst),
      },
      goldRateUsed: goldRate,
      isLive: rates.source === 'live',
    };
  }

  // Fallback: use stored basePrice, adjust by gold rate ratio vs stored rate
  const storedRate = purity.startsWith('22') ? (config['gold_rate_22k'] ?? 6500)
    : purity.startsWith('14') ? (config['gold_rate_14k'] ?? 4200)
    : (config['gold_rate_18k'] ?? 5400);

  const basePrice = params.basePrice ?? 0;
  const ratio = storedRate > 0 ? goldRate / storedRate : 1;
  const adjustedPrice = Math.round(basePrice * ratio);

  return {
    displayPrice: adjustedPrice,
    originalPrice: params.basePrice ? Math.round(adjustedPrice * 1.15) : null,
    breakdown: { goldValue: 0, diamondValue: 0, gemstoneValue: 0, makingCharges: 0, gst: 0 },
    goldRateUsed: goldRate,
    isLive: rates.source === 'live',
  };
}

import { db } from '@/server/db/client';
import { pricingConfig } from '@/server/db/schema';

// Free gold rate API — goldapi.io compatible public endpoint
// Uses goldpricez.com public JSON feed (no key required)
const GOLD_API_URL = 'https://data-asg.goldprice.org/dbXRates/INR';

// Cache TTL: 30 minutes
const CACHE_TTL_MS = 30 * 60 * 1000;

let memCache: { rates: GoldRates; fetchedAt: number } | null = null;

export interface GoldRates {
  rate22k: number;
  rate18k: number;
  rate14k: number;
  source: 'live' | 'db' | 'fallback';
  fetchedAt: string;
}

/** Fetch live gold price per troy ounce in INR, convert to per-gram rates */
async function fetchLiveRates(): Promise<GoldRates | null> {
  try {
    const res = await fetch(GOLD_API_URL, {
      headers: { 'User-Agent': 'Diamonday/1.0' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const data = await res.json() as { items?: Array<{ xauPrice?: number }> };
    const xauPriceINR = data?.items?.[0]?.xauPrice;
    if (!xauPriceINR || typeof xauPriceINR !== 'number') return null;

    // 1 troy ounce = 31.1035 grams; 24K pure gold
    const rate24kPerGram = xauPriceINR / 31.1035;
    const rate22k = Math.round(rate24kPerGram * (22 / 24));
    const rate18k = Math.round(rate24kPerGram * (18 / 24));
    const rate14k = Math.round(rate24kPerGram * (14 / 24));

    return { rate22k, rate18k, rate14k, source: 'live', fetchedAt: new Date().toISOString() };
  } catch {
    return null;
  }
}

/** Persist live rates to DB so they survive restarts */
async function persistRatesToDb(rates: GoldRates): Promise<void> {
  const updates = [
    { key: 'gold_rate_22k', value: String(rates.rate22k), label: 'Gold Rate 22K (₹/gram)' },
    { key: 'gold_rate_18k', value: String(rates.rate18k), label: 'Gold Rate 18K (₹/gram)' },
    { key: 'gold_rate_14k', value: String(rates.rate14k), label: 'Gold Rate 14K (₹/gram)' },
    { key: 'gold_rate_fetched_at', value: rates.fetchedAt, label: 'Gold Rate Last Fetched' },
    { key: 'gold_rate_source', value: rates.source, label: 'Gold Rate Source' },
  ];
  for (const u of updates) {
    await db.insert(pricingConfig).values(u).onDuplicateKeyUpdate({ set: { value: u.value } });
  }
}

/** Load rates from DB (fallback when live fetch fails) */
async function loadRatesFromDb(): Promise<GoldRates | null> {
  try {
    const rows = await db.select().from(pricingConfig);
    const map: Record<string, string> = {};
    rows.forEach((r) => { map[r.key] = r.value; });

    const r22 = parseFloat(map['gold_rate_22k'] ?? '0');
    const r18 = parseFloat(map['gold_rate_18k'] ?? '0');
    const r14 = parseFloat(map['gold_rate_14k'] ?? '0');
    if (!r22 || !r18 || !r14) return null;

    return {
      rate22k: r22, rate18k: r18, rate14k: r14,
      source: 'db',
      fetchedAt: map['gold_rate_fetched_at'] ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

/** Get current gold rates — live → DB → hardcoded fallback */
export async function getGoldRates(): Promise<GoldRates> {
  // 1. Check in-memory cache
  if (memCache && Date.now() - memCache.fetchedAt < CACHE_TTL_MS) {
    return memCache.rates;
  }

  // 2. Try live API
  const live = await fetchLiveRates();
  if (live) {
    memCache = { rates: live, fetchedAt: Date.now() };
    persistRatesToDb(live).catch(() => {}); // fire-and-forget
    return live;
  }

  // 3. Fall back to DB
  const dbRates = await loadRatesFromDb();
  if (dbRates) {
    memCache = { rates: { ...dbRates, source: 'db' }, fetchedAt: Date.now() };
    return memCache.rates;
  }

  // 4. Hardcoded fallback (approximate market rates)
  const fallback: GoldRates = {
    rate22k: 6800, rate18k: 5600, rate14k: 4350,
    source: 'fallback', fetchedAt: new Date().toISOString(),
  };
  memCache = { rates: fallback, fetchedAt: Date.now() };
  return fallback;
}

/** Invalidate in-memory cache (called after admin manual override) */
export function invalidateGoldRateCache(): void {
  memCache = null;
}

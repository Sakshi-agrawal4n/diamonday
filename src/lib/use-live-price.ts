import { useState, useEffect } from 'react';

export interface GoldRates {
  rate22k: number;
  rate18k: number;
  rate14k: number;
  source: 'live' | 'db' | 'fallback';
  fetchedAt: string;
}

export interface PriceBreakdown {
  goldValue: number;
  diamondValue: number;
  gemstoneValue: number;
  makingCharges: number;
  gst: number;
}

export interface LivePriceResult {
  displayPrice: number | null;
  originalPrice: number | null;
  goldRateUsed: number | null;
  isLive: boolean;
  loading: boolean;
  rates: GoldRates | null;
  breakdown: PriceBreakdown | null;
}

// Module-level cache so all product cards share one fetch
let ratesCache: GoldRates | null = null;
let ratesCachedAt = 0;
const RATES_TTL = 10 * 60 * 1000; // 10 min client-side

let ratesFetchPromise: Promise<GoldRates | null> | null = null;

async function fetchGoldRates(): Promise<GoldRates | null> {
  if (ratesCache && Date.now() - ratesCachedAt < RATES_TTL) return ratesCache;
  if (ratesFetchPromise) return ratesFetchPromise;

  ratesFetchPromise = fetch('/api/pricing/gold-rates')
    .then((r) => r.ok ? r.json() as Promise<GoldRates> : null)
    .then((rates) => {
      if (rates) { ratesCache = rates; ratesCachedAt = Date.now(); }
      ratesFetchPromise = null;
      return rates;
    })
    .catch(() => { ratesFetchPromise = null; return null; });

  return ratesFetchPromise;
}

interface ProductPricingParams {
  metalWeight?: number | null;
  goldPurity?: string | null;
  diamondCarat?: number | null;
  gemstoneCarat?: number | null;
  basePrice?: number | null;
}

export function useLivePrice(params: ProductPricingParams): LivePriceResult {
  const [result, setResult] = useState<LivePriceResult>({
    displayPrice: params.basePrice ?? null,
    originalPrice: null,
    goldRateUsed: null,
    isLive: false,
    loading: true,
    rates: null,
    breakdown: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const rates = await fetchGoldRates();
      if (cancelled || !rates) {
        setResult((prev) => ({ ...prev, loading: false, breakdown: null }));
        return;
      }

      try {
        const res = await fetch('/api/pricing/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        if (!res.ok) throw new Error('calc failed');
        const data = await res.json() as {
          displayPrice: number; originalPrice: number | null;
          goldRateUsed: number; isLive: boolean;
          breakdown: PriceBreakdown | null;
        };
        if (!cancelled) {
          setResult({ displayPrice: data.displayPrice, originalPrice: data.originalPrice, goldRateUsed: data.goldRateUsed, isLive: data.isLive, loading: false, rates, breakdown: data.breakdown ?? null });
        }
      } catch {
        if (!cancelled) setResult((prev) => ({ ...prev, loading: false, rates, breakdown: null }));
      }
    }

    load();
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.metalWeight, params.goldPurity, params.basePrice]);

  return result;
}

/** Standalone hook to get just the current gold rates (for display in header/admin) */
export function useGoldRates(): { rates: GoldRates | null; loading: boolean } {
  const [rates, setRates] = useState<GoldRates | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGoldRates().then((r) => { setRates(r); setLoading(false); });
  }, []);

  return { rates, loading };
}

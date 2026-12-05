import { useEffect, useState } from 'react';
import { useCartStore, type CartItem } from './cart-store';

/** Mirrors CartQuote in src/server/services/checkout-quote.service.ts */
export interface CartQuote {
  lines: Array<Omit<CartItem, 'id'> & { lineTotal: number }>;
  subtotal: number;
  discount: number;
  coupon: { id: number; code: string; type: string; discount: number } | null;
  shipping: number;
  gstIncluded: number;
  total: number;
}

export function cartItemsForServer(items: CartItem[]) {
  return items.map(({ productSlug, goldPurity, goldColour, size, quantity }) => ({
    productSlug, goldPurity, goldColour, size, quantity,
  }));
}

/**
 * Prices the cart on the server — the same numbers checkout will charge. Re-runs
 * when the cart or coupon changes and writes refreshed unit prices back into the
 * cart store. `error` is a customer-facing message (bad coupon, missing size…).
 */
export function useCartQuote(couponCode: string | null) {
  const items = useCartStore((s) => s.items);
  const syncPrices = useCartStore((s) => s.syncPrices);
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Only what the server prices on; changing a price doesn't trigger a re-quote
  const key = JSON.stringify([cartItemsForServer(items), couponCode]);

  useEffect(() => {
    if (items.length === 0) { setQuote(null); setError(''); return; }
    const ctrl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/checkout/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: cartItemsForServer(items), couponCode }),
          signal: ctrl.signal,
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? 'Could not price your cart'); setQuote(null); return; }
        setError('');
        setQuote(data as CartQuote);
        syncPrices((data as CartQuote).lines);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') { setError('Could not price your cart. Please try again.'); setQuote(null); }
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 250);
    return () => { ctrl.abort(); clearTimeout(t); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { quote, error, loading };
}

import { useEffect, useState } from 'react';
import { useCartStore, type CartItem } from './cart-store';

/** The parts of the server Quote (src/server/services/checkout.service.ts) the cart page uses. */
export interface CartQuote {
  lines: Array<{
    productSlug: string;
    goldPurity: string;
    goldColour: string;
    size?: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  subtotal: number;
  discount: number;
  shipping: number;
  gstIncluded: number;
  total: number;
}

/** What the server needs to price the cart: what is wanted, never what it costs. */
export function cartItemsForServer(items: CartItem[]) {
  return items.map(({ productSlug, goldPurity, goldColour, size, quantity }) => ({
    productSlug, goldPurity, goldColour, size, quantity,
  }));
}

/**
 * Prices the cart on the server (/api/checkout/quote), so the cart page shows the
 * same numbers checkout will charge. Re-runs when the cart changes and writes the
 * refreshed unit prices back into the cart store (prices move with the gold rate).
 * `error` is a customer-facing message (item unavailable, missing size…).
 */
export function useCartQuote() {
  const items = useCartStore((s) => s.items);
  const syncPrices = useCartStore((s) => s.syncPrices);
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [error, setError] = useState('');

  // Only what the server prices on; a price update doesn't trigger a re-quote
  const key = JSON.stringify(cartItemsForServer(items));

  useEffect(() => {
    if (items.length === 0) { setQuote(null); setError(''); return; }
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch('/api/checkout/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: cartItemsForServer(items) }),
          signal: ctrl.signal,
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? 'Could not price your cart'); setQuote(null); return; }
        const q = data as CartQuote;
        setError('');
        setQuote(q);
        syncPrices(q.lines.map((l) => ({ ...l, basePrice: l.unitPrice })));
      } catch (e) {
        if ((e as Error).name !== 'AbortError') { setError('Could not price your cart. Please try again.'); setQuote(null); }
      }
    }, 250);
    return () => { ctrl.abort(); clearTimeout(t); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return { quote, error };
}

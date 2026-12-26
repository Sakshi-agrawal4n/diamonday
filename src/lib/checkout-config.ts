/**
 * Single source of truth for checkout money rules.
 *
 * Used by the server (authoritative quote that is charged through Razorpay)
 * and by the cart/checkout UI (display only). Keep these in ONE place so the
 * cart, checkout, FAQ and the amount actually charged can never drift apart.
 *
 * Pricing convention: every displayed product price is GST-INCLUSIVE (the
 * price calculator already adds GST). Checkout therefore never adds GST on
 * top of the subtotal; it only reports how much of the total is GST.
 */

/** Orders at or above this value (after any discount) ship free. */
export const FREE_SHIPPING_THRESHOLD = 5000;

/** Flat shipping fee (INR) for orders below the free-shipping threshold. */
export const SHIPPING_FEE = 199;

/** Used only if `gst_percent` is missing from the pricing_config table. */
export const DEFAULT_GST_PERCENT = 3;

export interface TotalsInput {
  /** Sum of GST-inclusive line totals. */
  subtotal: number;
  /** Coupon discount in INR (already capped by the caller). */
  discount?: number;
  /** True when a free-shipping coupon is applied. */
  freeShippingCoupon?: boolean;
  /** GST percentage that is already included in prices. */
  gstPercent?: number;
}

export interface Totals {
  subtotal: number;
  discount: number;
  afterDiscount: number;
  shipping: number;
  /** Portion of `afterDiscount` that is GST (informational, already inside the price). */
  gstIncluded: number;
  /** Amount the customer pays (INR). */
  total: number;
}

export function computeTotals(input: TotalsInput): Totals {
  const subtotal = Math.max(0, Math.round(input.subtotal));
  const discount = Math.min(subtotal, Math.max(0, Math.round(input.discount ?? 0)));
  const afterDiscount = subtotal - discount;
  const gstPercent = input.gstPercent ?? DEFAULT_GST_PERCENT;

  const freeShipping =
    afterDiscount === 0 || input.freeShippingCoupon === true || afterDiscount >= FREE_SHIPPING_THRESHOLD;
  const shipping = freeShipping ? 0 : SHIPPING_FEE;

  // GST is already inside the price: gst = price * rate / (100 + rate)
  const gstIncluded = Math.round((afterDiscount * gstPercent) / (100 + gstPercent));

  return {
    subtotal,
    discount,
    afterDiscount,
    shipping,
    gstIncluded,
    total: afterDiscount + shipping,
  };
}

/**
 * Server-side cart pricing — the single source of truth for what a customer pays.
 *
 * The browser only sends *what* it wants (product, purity, colour, size, qty, coupon
 * code). Every amount is computed here with the same live-pricing formula the
 * storefront displays (calculatePrice), so the price shown on the product card is
 * the price charged. Unit prices are GST-inclusive (calculatePrice adds GST), so GST
 * is reported as "included" and never added on top.
 */
import { inArray, eq } from 'drizzle-orm';
import { db } from '@/server/db/client';
import { products, coupons, pricingConfig } from '@/server/db/schema';
import { getGoldRates } from './gold-rate.service';
import { calculatePrice } from './pricing-calculator.service';

export const FREE_SHIPPING_THRESHOLD = 5000;
export const SHIPPING_FEE = 199;
const MAX_QTY_PER_LINE = 10;
const MAX_LINES = 50;

export interface CartLineInput {
  productSlug: string;
  goldPurity?: string;
  goldColour?: string;
  size?: string;
  quantity: number;
}

export interface QuotedLine {
  productSlug: string;
  productName: string;
  image: string;
  categorySlug: string;
  goldPurity: string;
  goldColour: string;
  size?: string;
  quantity: number;
  /** GST-inclusive unit price in rupees. Named basePrice for compatibility with stored orders and the cart UI. */
  basePrice: number;
  lineTotal: number;
}

export interface AppliedCoupon {
  id: number;
  code: string;
  type: string;
  discount: number;
}

export interface CartQuote {
  lines: QuotedLine[];
  subtotal: number;
  discount: number;
  coupon: AppliedCoupon | null;
  shipping: number;
  /** GST already contained in the total (informational, not added). */
  gstIncluded: number;
  total: number;
}

/** A problem the customer can fix (bad coupon, missing size…) — safe to show as-is. */
export class QuoteError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export async function validateCoupon(code: string, subtotal: number): Promise<AppliedCoupon> {
  const [coupon] = await db!.select().from(coupons).where(eq(coupons.code, code.toUpperCase().trim()));
  if (!coupon) throw new QuoteError('Invalid coupon code', 404);
  if (!coupon.isActive) throw new QuoteError('This coupon is no longer active');
  if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) throw new QuoteError('This coupon has expired');
  if (coupon.usageLimit && (coupon.usageCount ?? 0) >= coupon.usageLimit) throw new QuoteError('Coupon usage limit reached');
  if (coupon.minOrderAmount && subtotal < parseFloat(String(coupon.minOrderAmount))) {
    throw new QuoteError(`Minimum order amount ₹${coupon.minOrderAmount} required`);
  }

  let discount = 0;
  if (coupon.type === 'percent') {
    discount = (subtotal * parseFloat(String(coupon.value))) / 100;
    if (coupon.maxDiscount) discount = Math.min(discount, parseFloat(String(coupon.maxDiscount)));
  } else if (coupon.type === 'flat') {
    discount = parseFloat(String(coupon.value));
  }
  // free_shipping: no item discount; shipping is waived in quoteCart
  discount = Math.max(0, Math.min(Math.round(discount), subtotal));

  return { id: coupon.id, code: coupon.code, type: coupon.type, discount };
}

async function getGstPercent(): Promise<number> {
  const [row] = await db!.select().from(pricingConfig).where(eq(pricingConfig.key, 'gst_percent'));
  const pct = row ? parseFloat(row.value) : NaN;
  return Number.isFinite(pct) ? pct : 3; // same default as calculatePrice
}

export async function quoteCart(items: unknown, couponCode?: string | null): Promise<CartQuote> {
  if (!Array.isArray(items) || items.length === 0) throw new QuoteError('Your cart is empty');
  if (items.length > MAX_LINES) throw new QuoteError('Too many items in cart');

  const input: CartLineInput[] = items.map((raw) => {
    const i = raw as Partial<CartLineInput>;
    const quantity = Number(i.quantity);
    if (typeof i.productSlug !== 'string' || !i.productSlug) throw new QuoteError('Invalid cart item');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY_PER_LINE) {
      throw new QuoteError(`Quantity must be between 1 and ${MAX_QTY_PER_LINE}`);
    }
    return { ...i, productSlug: i.productSlug, quantity };
  });

  const slugs = [...new Set(input.map((i) => i.productSlug))];
  const rows = await db!.select().from(products).where(inArray(products.slug, slugs));
  const bySlug = new Map(rows.map((p) => [p.slug, p]));
  const rates = await getGoldRates();

  const lines: QuotedLine[] = [];
  for (const item of input) {
    const p = bySlug.get(item.productSlug);
    if (!p || p.isActive === false) throw new QuoteError('An item in your cart is no longer available');
    if (p.inStock === false) throw new QuoteError(`${p.name} is out of stock`);

    const purities = p.availablePurities?.length ? p.availablePurities : [p.goldPurity ?? '18K'];
    const goldPurity = item.goldPurity ?? p.goldPurity ?? purities[0];
    if (!purities.includes(goldPurity)) throw new QuoteError(`${goldPurity} is not available for ${p.name}`);

    const colours = p.availableColours?.length ? p.availableColours : [p.goldColour ?? 'Yellow'];
    const goldColour = item.goldColour ?? p.goldColour ?? colours[0];
    if (!colours.includes(goldColour)) throw new QuoteError(`${goldColour} gold is not available for ${p.name}`);

    const sizes = p.availableSizes ?? [];
    if (sizes.length > 0 && (!item.size || !sizes.includes(item.size))) {
      throw new QuoteError(`Please choose a valid size for ${p.name}`);
    }

    const price = await calculatePrice(
      {
        metalWeight: p.metalWeight ? Number(p.metalWeight) : null,
        goldPurity,
        diamondCarat: p.diamondCarat ? Number(p.diamondCarat) : null,
        gemstoneCarat: p.gemstoneCarat ? Number(p.gemstoneCarat) : null,
        basePrice: Number(p.basePrice),
      },
      rates,
    );
    const unit = price.displayPrice;
    if (!Number.isFinite(unit) || unit <= 0) throw new QuoteError(`${p.name} cannot be priced right now`, 503);

    lines.push({
      productSlug: p.slug,
      productName: p.name,
      image: p.images?.[0] ?? '',
      categorySlug: p.categorySlug,
      goldPurity,
      goldColour,
      size: sizes.length > 0 ? item.size : undefined,
      quantity: item.quantity,
      basePrice: unit,
      lineTotal: unit * item.quantity,
    });
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  const coupon = couponCode ? await validateCoupon(couponCode, subtotal) : null;
  const discount = coupon?.discount ?? 0;
  const afterDiscount = subtotal - discount;
  const freeShip = coupon?.type === 'free_shipping' || afterDiscount >= FREE_SHIPPING_THRESHOLD;
  const shipping = freeShip ? 0 : SHIPPING_FEE;
  const gstPct = await getGstPercent();
  const gstIncluded = Math.round(afterDiscount - afterDiscount / (1 + gstPct / 100));

  return { lines, subtotal, discount, coupon, shipping, gstIncluded, total: afterDiscount + shipping };
}

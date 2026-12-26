/**
 * Server-authoritative checkout.
 *
 * The browser sends WHAT the customer wants (product slug, purity, size,
 * quantity, coupon code). The server decides WHAT IT COSTS. Nothing the client
 * says about prices, GST, shipping, discounts or totals is ever trusted.
 *
 * Flow:
 *   1. quote  – price the cart (used for display, and again at payment time)
 *   2. create – re-quote, create the Razorpay order for that exact amount and
 *               return a signed "snapshot" token bound to the Razorpay order id
 *   3. verify – check Razorpay's signature AND the snapshot token, then write
 *               the order from the snapshot (never from client-supplied data)
 */
import crypto from 'node:crypto';
import { computeTotals } from '@/lib/checkout-config';
import type { Product, Coupon } from '@/server/db/schema';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface RequestedItem {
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
  goldPurity: string;
  goldColour: string;
  size?: string;
  quantity: number;
  /** GST-inclusive price for ONE unit, computed by the server. */
  unitPrice: number;
  lineTotal: number;
}

export interface QuoteCoupon {
  id: number;
  code: string;
  type: string;
  value: string;
  discount: number;
  freeShipping: boolean;
}

export interface Quote {
  lines: QuotedLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  /** GST already included in the prices (informational). */
  gstIncluded: number;
  gstPercent: number;
  total: number;
  coupon: QuoteCoupon | null;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
}

/** An error whose message is safe to show to the customer. */
export class CheckoutError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'CheckoutError';
    this.status = status;
  }
}

export interface QuoteDeps {
  loadProducts(slugs: string[]): Promise<Product[]>;
  /** GST-inclusive unit price for this product at the chosen gold purity. */
  priceProduct(product: Product, goldPurity: string): Promise<number>;
  loadCoupon(code: string): Promise<Coupon | null>;
  gstPercent(): Promise<number>;
  now(): Date;
}

export const MAX_LINES = 20;
export const MAX_QTY_PER_LINE = 10;

// ─── Coupon rules ────────────────────────────────────────────────────────────

export function evaluateCoupon(
  coupon: Coupon,
  subtotal: number,
  now: Date,
): { discount: number; freeShipping: boolean } {
  if (!coupon.isActive) throw new CheckoutError('This coupon is no longer active');
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) throw new CheckoutError('This coupon has expired');
  if (coupon.usageLimit && (coupon.usageCount ?? 0) >= coupon.usageLimit) {
    throw new CheckoutError('Coupon usage limit reached');
  }
  const minOrder = parseFloat(String(coupon.minOrderAmount ?? '0')) || 0;
  if (minOrder > 0 && subtotal < minOrder) {
    throw new CheckoutError(`Minimum order amount ₹${minOrder.toLocaleString('en-IN')} required`);
  }

  const value = parseFloat(String(coupon.value)) || 0;
  let discount = 0;
  let freeShipping = false;

  if (coupon.type === 'percent') {
    discount = (subtotal * value) / 100;
    const cap = coupon.maxDiscount ? parseFloat(String(coupon.maxDiscount)) : 0;
    if (cap > 0) discount = Math.min(discount, cap);
  } else if (coupon.type === 'flat') {
    discount = value;
  } else if (coupon.type === 'free_shipping') {
    freeShipping = true;
  } else {
    throw new CheckoutError('This coupon cannot be applied');
  }

  // A coupon can never take more than the cart is worth.
  discount = Math.min(Math.max(0, Math.round(discount)), subtotal);
  return { discount, freeShipping };
}

// ─── Quote ───────────────────────────────────────────────────────────────────

function cleanString(v: unknown, max = 100): string | undefined {
  if (typeof v !== 'string') return undefined;
  const s = v.trim();
  return s ? s.slice(0, max) : undefined;
}

export async function buildQuote(
  input: { items: unknown; couponCode?: unknown },
  deps: QuoteDeps,
): Promise<Quote> {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new CheckoutError('Your cart is empty');
  }
  if (input.items.length > MAX_LINES) throw new CheckoutError('Too many items in the cart');

  const requested: RequestedItem[] = input.items.map((raw): RequestedItem => {
    const r = (raw ?? {}) as Record<string, unknown>;
    const quantity = Number(r.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QTY_PER_LINE) {
      throw new CheckoutError(`Quantity must be between 1 and ${MAX_QTY_PER_LINE}`);
    }
    const productSlug = cleanString(r.productSlug, 200);
    if (!productSlug) throw new CheckoutError('Invalid item in the cart');
    return {
      productSlug,
      goldPurity: cleanString(r.goldPurity, 20),
      goldColour: cleanString(r.goldColour, 20),
      size: cleanString(r.size, 20),
      quantity,
    };
  });

  const slugs = [...new Set(requested.map((r) => r.productSlug))];
  const found = await deps.loadProducts(slugs);
  const bySlug = new Map(found.map((p) => [p.slug, p]));

  const lines: QuotedLine[] = [];
  for (const item of requested) {
    const product = bySlug.get(item.productSlug);
    if (!product || product.isActive === false) {
      throw new CheckoutError('An item in your cart is no longer available', 409);
    }
    if (product.inStock === false) {
      throw new CheckoutError(`${product.name} is currently out of stock`, 409);
    }

    const purities = product.availablePurities?.length ? product.availablePurities : [product.goldPurity ?? '18K'];
    const goldPurity = item.goldPurity ?? product.goldPurity ?? '18K';
    if (!purities.includes(goldPurity)) {
      throw new CheckoutError(`${goldPurity} gold is not available for ${product.name}`);
    }

    const colours = product.availableColours?.length ? product.availableColours : [product.goldColour ?? 'Yellow'];
    const goldColour = item.goldColour ?? product.goldColour ?? 'Yellow';
    if (!colours.includes(goldColour)) {
      throw new CheckoutError(`${goldColour} gold is not available for ${product.name}`);
    }

    let size: string | undefined;
    if (product.availableSizes && product.availableSizes.length > 0) {
      if (!item.size || !product.availableSizes.includes(item.size)) {
        throw new CheckoutError(`Please choose a valid size for ${product.name}`);
      }
      size = item.size;
    }

    const unitPrice = Math.round(await deps.priceProduct(product, goldPurity));
    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      throw new CheckoutError(`${product.name} cannot be priced right now. Please try again shortly.`, 503);
    }

    lines.push({
      productSlug: product.slug,
      productName: product.name,
      image: product.images?.[0] ?? '',
      goldPurity,
      goldColour,
      size,
      quantity: item.quantity,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.lineTotal, 0);

  let coupon: QuoteCoupon | null = null;
  let discount = 0;
  let freeShippingCoupon = false;
  const code = cleanString(input.couponCode, 50)?.toUpperCase();
  if (code) {
    const row = await deps.loadCoupon(code);
    if (!row) throw new CheckoutError('Invalid coupon code', 404);
    const result = evaluateCoupon(row, subtotal, deps.now());
    discount = result.discount;
    freeShippingCoupon = result.freeShipping;
    coupon = {
      id: row.id,
      code: row.code,
      type: row.type,
      value: String(row.value),
      discount: result.discount,
      freeShipping: result.freeShipping,
    };
  }

  const gstPercent = await deps.gstPercent();
  const totals = computeTotals({ subtotal, discount, freeShippingCoupon, gstPercent });

  return {
    lines,
    subtotal: totals.subtotal,
    discount: totals.discount,
    shipping: totals.shipping,
    gstIncluded: totals.gstIncluded,
    gstPercent,
    total: totals.total,
    coupon,
  };
}

// ─── Shipping address validation ─────────────────────────────────────────────

export function validateAddress(raw: unknown): ShippingAddress {
  const a = (raw ?? {}) as Record<string, unknown>;
  const fullName = cleanString(a.fullName, 100);
  const line1 = cleanString(a.line1, 200);
  const city = cleanString(a.city, 100);
  const state = cleanString(a.state, 100);
  const country = cleanString(a.country, 60) ?? 'India';
  const phone = cleanString(a.phone, 20);
  const pincode = cleanString(a.pincode, 12);

  if (!fullName || !line1 || !city || !state || !phone || !pincode) {
    throw new CheckoutError('Please fill all required address fields');
  }
  if (!/^[+\d][\d\s-]{7,18}$/.test(phone)) throw new CheckoutError('Please enter a valid phone number');
  if (country.toLowerCase() === 'india' && !/^\d{6}$/.test(pincode)) {
    throw new CheckoutError('Please enter a valid 6-digit pincode');
  }
  return { fullName, phone, line1, line2: cleanString(a.line2, 200), city, state, pincode, country };
}

export function validateEmail(raw: unknown): string | undefined {
  const email = cleanString(raw, 255);
  if (!email) return undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new CheckoutError('Please enter a valid email address');
  return email;
}

// ─── Order numbers ───────────────────────────────────────────────────────────

// No I, O, 0, 1 – avoids look-alike characters when read out over the phone.
const ORDER_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * `DM` + yymmdd + 8 random characters (40 bits from a CSPRNG).
 * Unguessable, so an order number works as a capability for the confirmation page.
 */
export function generateOrderNumber(now: Date = new Date()): string {
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const bytes = crypto.randomBytes(8);
  let rand = '';
  for (let i = 0; i < 8; i++) rand += ORDER_ALPHABET[bytes[i] % ORDER_ALPHABET.length];
  return `DM${y}${m}${d}${rand}`;
}

/** Old format: DM + yymmdd + 4 digits. These are guessable, so lookups are restricted. */
export function isLegacyOrderNumber(orderNumber: string): boolean {
  return /^DM\d{10}$/.test(orderNumber);
}

// ─── Signed snapshot token ───────────────────────────────────────────────────

export interface CheckoutSnapshot {
  v: 1;
  /** Razorpay order this snapshot is bound to. */
  rzpOrderId: string;
  orderNumber: string;
  /** Unix ms after which the snapshot is rejected. */
  exp: number;
  lines: QuotedLine[];
  subtotal: number;
  discount: number;
  shipping: number;
  gstIncluded: number;
  total: number;
  couponId?: number;
  couponCode?: string;
  shippingAddress: ShippingAddress;
  guestEmail?: string;
  notes?: string;
}

export const SNAPSHOT_TTL_MS = 24 * 60 * 60 * 1000;

function hmac(payload: string, secret: string): Buffer {
  return crypto.createHmac('sha256', `diamonday-checkout-v1:${secret}`).update(payload).digest();
}

export function signSnapshot(snapshot: CheckoutSnapshot, secret: string): string {
  const payload = Buffer.from(JSON.stringify(snapshot), 'utf8').toString('base64url');
  return `${payload}.${hmac(payload, secret).toString('base64url')}`;
}

export function verifySnapshot(token: unknown, secret: string, now: number = Date.now()): CheckoutSnapshot | null {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;

  const expected = hmac(payload, secret);
  let given: Buffer;
  try {
    given = Buffer.from(sig, 'base64url');
  } catch {
    return null;
  }
  if (given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) return null;

  try {
    const snap = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as CheckoutSnapshot;
    if (snap.v !== 1 || typeof snap.exp !== 'number' || snap.exp < now) return null;
    return snap;
  } catch {
    return null;
  }
}

// ─── Razorpay signature ──────────────────────────────────────────────────────

export function isValidRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  keySecret: string,
): boolean {
  const expected = crypto.createHmac('sha256', keySecret).update(`${orderId}|${paymentId}`).digest();
  let given: Buffer;
  try {
    given = Buffer.from(signature, 'hex');
  } catch {
    return false;
  }
  return given.length === expected.length && crypto.timingSafeEqual(given, expected);
}

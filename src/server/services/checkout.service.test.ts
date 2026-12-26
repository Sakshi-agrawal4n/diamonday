// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  buildQuote,
  CheckoutError,
  evaluateCoupon,
  generateOrderNumber,
  isLegacyOrderNumber,
  isValidRazorpaySignature,
  signSnapshot,
  validateAddress,
  validateEmail,
  verifySnapshot,
  type CheckoutSnapshot,
  type QuoteDeps,
} from './checkout.service';
import { computeTotals } from '@/lib/checkout-config';
import crypto from 'node:crypto';

// ── Fixtures ────────────────────────────────────────────────────────────────

type P = Parameters<QuoteDeps['priceProduct']>[0];
type C = NonNullable<Awaited<ReturnType<QuoteDeps['loadCoupon']>>>;

const product = (over: Partial<P> = {}): P =>
  ({
    id: 1, slug: 'ring', name: 'Solitaire Ring', categorySlug: 'rings',
    basePrice: '65000', goldPurity: '18K', goldColour: 'Yellow',
    availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White'],
    availableSizes: ['6', '7'], images: ['/img/ring.jpg'],
    isActive: true, inStock: true,
    ...over,
  }) as P;

const coupon = (over: Partial<C> = {}): C =>
  ({
    id: 7, code: 'SAVE10', type: 'percent', value: '10', minOrderAmount: '0',
    maxDiscount: null, usageLimit: null, usageCount: 0, isActive: true, expiresAt: null,
    ...over,
  }) as C;

function deps(over: Partial<QuoteDeps> = {}, products: P[] = [product()], coupons: C[] = []): QuoteDeps {
  return {
    loadProducts: async (slugs) => products.filter((p) => slugs.includes(p.slug)),
    // 18K = 60,000, 14K = 48,000 (GST-inclusive), decided by the SERVER
    priceProduct: async (_p, purity) => (purity === '14K' ? 48000 : 60000),
    loadCoupon: async (code) => coupons.find((c) => c.code === code) ?? null,
    gstPercent: async () => 3,
    now: () => new Date('2026-06-01T00:00:00Z'),
    ...over,
  };
}

const item = (over: Record<string, unknown> = {}) => ({
  productSlug: 'ring', goldPurity: '18K', goldColour: 'Yellow', size: '6', quantity: 1, ...over,
});

// ── computeTotals ───────────────────────────────────────────────────────────

describe('computeTotals', () => {
  it('charges flat shipping below the free-shipping threshold', () => {
    expect(computeTotals({ subtotal: 4000 })).toMatchObject({ shipping: 199, total: 4199 });
  });

  it('ships free at or above the threshold', () => {
    expect(computeTotals({ subtotal: 5000 })).toMatchObject({ shipping: 0, total: 5000 });
  });

  it('does NOT add GST on top – it only reports the included part', () => {
    const t = computeTotals({ subtotal: 103000, gstPercent: 3 });
    expect(t.total).toBe(103000);
    expect(t.gstIncluded).toBe(3000);
  });

  it('applies the free-shipping threshold after the discount', () => {
    expect(computeTotals({ subtotal: 5500, discount: 1000 })).toMatchObject({ shipping: 199, total: 4699 });
  });

  it('never lets a discount exceed the subtotal', () => {
    expect(computeTotals({ subtotal: 1000, discount: 99999 })).toMatchObject({ discount: 1000, total: 0 });
  });

  it('honours a free-shipping coupon', () => {
    expect(computeTotals({ subtotal: 1000, freeShippingCoupon: true }).shipping).toBe(0);
  });
});

// ── evaluateCoupon ──────────────────────────────────────────────────────────

describe('evaluateCoupon', () => {
  const now = new Date('2026-06-01T00:00:00Z');

  it('percent coupon respects maxDiscount', () => {
    expect(evaluateCoupon(coupon({ value: '20', maxDiscount: '5000' }), 100000, now).discount).toBe(5000);
  });

  it('flat coupon cannot exceed the cart value', () => {
    expect(evaluateCoupon(coupon({ type: 'flat', value: '50000' }), 20000, now).discount).toBe(20000);
  });

  it('free_shipping coupon gives no discount but flags free shipping', () => {
    expect(evaluateCoupon(coupon({ type: 'free_shipping' }), 1000, now)).toEqual({ discount: 0, freeShipping: true });
  });

  it.each([
    ['inactive', { isActive: false }],
    ['expired', { expiresAt: new Date('2026-01-01') }],
    ['used up', { usageLimit: 5, usageCount: 5 }],
    ['below minimum', { minOrderAmount: '100000' }],
    ['unknown type', { type: 'bogus' }],
  ])('rejects %s coupons', (_name, over) => {
    expect(() => evaluateCoupon(coupon(over as Partial<C>), 50000, now)).toThrow(CheckoutError);
  });
});

// ── buildQuote ──────────────────────────────────────────────────────────────

describe('buildQuote', () => {
  it('prices the cart on the server and ignores any price the client sends', async () => {
    const q = await buildQuote(
      // A malicious client claims the ring costs ₹1 and the total is ₹1.
      { items: [item({ basePrice: 1, unitPrice: 1, price: 1, totalAmount: 1, quantity: 2 })] },
      deps(),
    );
    expect(q.lines[0].unitPrice).toBe(60000);
    expect(q.subtotal).toBe(120000);
    expect(q.total).toBe(120000);
  });

  it('uses the price for the chosen purity', async () => {
    const q = await buildQuote({ items: [item({ goldPurity: '14K' })] }, deps());
    expect(q.lines[0].unitPrice).toBe(48000);
  });

  it('applies a coupon computed server-side', async () => {
    const q = await buildQuote({ items: [item()], couponCode: 'save10' }, deps({}, [product()], [coupon()]));
    expect(q.discount).toBe(6000);
    expect(q.total).toBe(54000);
    expect(q.coupon?.code).toBe('SAVE10');
  });

  it('rejects an unknown coupon', async () => {
    await expect(buildQuote({ items: [item()], couponCode: 'NOPE' }, deps())).rejects.toMatchObject({ status: 404 });
  });

  it('rejects empty carts, bad quantities and too many lines', async () => {
    await expect(buildQuote({ items: [] }, deps())).rejects.toThrow('empty');
    await expect(buildQuote({ items: 'x' }, deps())).rejects.toThrow(CheckoutError);
    await expect(buildQuote({ items: [item({ quantity: 0 })] }, deps())).rejects.toThrow('Quantity');
    await expect(buildQuote({ items: [item({ quantity: 1.5 })] }, deps())).rejects.toThrow('Quantity');
    await expect(buildQuote({ items: [item({ quantity: 999 })] }, deps())).rejects.toThrow('Quantity');
    await expect(buildQuote({ items: Array(21).fill(item()) }, deps())).rejects.toThrow('Too many');
  });

  it('rejects unknown, inactive and out-of-stock products', async () => {
    await expect(buildQuote({ items: [item({ productSlug: 'ghost' })] }, deps())).rejects.toMatchObject({ status: 409 });
    await expect(buildQuote({ items: [item()] }, deps({}, [product({ isActive: false })]))).rejects.toMatchObject({ status: 409 });
    await expect(buildQuote({ items: [item()] }, deps({}, [product({ inStock: false })]))).rejects.toThrow('out of stock');
  });

  it('rejects options the product does not offer', async () => {
    await expect(buildQuote({ items: [item({ goldPurity: '22K' })] }, deps())).rejects.toThrow('22K');
    await expect(buildQuote({ items: [item({ goldColour: 'Rose' })] }, deps())).rejects.toThrow('Rose');
  });

  it('requires a valid size only for sized products', async () => {
    await expect(buildQuote({ items: [item({ size: undefined })] }, deps())).rejects.toThrow('size');
    await expect(buildQuote({ items: [item({ size: '99' })] }, deps())).rejects.toThrow('size');
    const noSizes = product({ availableSizes: null });
    const q = await buildQuote({ items: [item({ size: undefined })] }, deps({}, [noSizes]));
    expect(q.lines[0].size).toBeUndefined();
  });

  it('fails safely if a product cannot be priced (never charges ₹0)', async () => {
    await expect(buildQuote({ items: [item()] }, deps({ priceProduct: async () => 0 }))).rejects.toMatchObject({ status: 503 });
    await expect(buildQuote({ items: [item()] }, deps({ priceProduct: async () => NaN }))).rejects.toMatchObject({ status: 503 });
  });
});

// ── Snapshot token ──────────────────────────────────────────────────────────

describe('snapshot token', () => {
  const secret = 'rzp_test_secret';
  const snap = (over: Partial<CheckoutSnapshot> = {}): CheckoutSnapshot => ({
    v: 1, rzpOrderId: 'order_ABC', orderNumber: 'DM260601ABCDEFGH', exp: Date.now() + 60_000,
    lines: [], subtotal: 60000, discount: 0, shipping: 0, gstIncluded: 1748, total: 60000,
    shippingAddress: { fullName: 'A', phone: '9999999999', line1: 'x', city: 'c', state: 's', pincode: '400001', country: 'India' },
    ...over,
  });

  it('round-trips', () => {
    const out = verifySnapshot(signSnapshot(snap(), secret), secret);
    expect(out?.total).toBe(60000);
    expect(out?.rzpOrderId).toBe('order_ABC');
  });

  it('rejects a token whose total was edited (the ₹1 attack)', () => {
    const token = signSnapshot(snap(), secret);
    const [payload, sig] = token.split('.');
    const forged = JSON.parse(Buffer.from(payload, 'base64url').toString());
    forged.total = 1;
    const forgedPayload = Buffer.from(JSON.stringify(forged)).toString('base64url');
    expect(verifySnapshot(`${forgedPayload}.${sig}`, secret)).toBeNull();
  });

  it('rejects a token signed with a different secret', () => {
    expect(verifySnapshot(signSnapshot(snap(), 'attacker'), secret)).toBeNull();
  });

  it('rejects expired, malformed and non-string tokens', () => {
    expect(verifySnapshot(signSnapshot(snap({ exp: Date.now() - 1 }), secret), secret)).toBeNull();
    expect(verifySnapshot('garbage', secret)).toBeNull();
    expect(verifySnapshot('a.b.c', secret)).toBeNull();
    expect(verifySnapshot(undefined, secret)).toBeNull();
    expect(verifySnapshot({}, secret)).toBeNull();
  });
});

// ── Razorpay signature ──────────────────────────────────────────────────────

describe('isValidRazorpaySignature', () => {
  const secret = 'shh';
  const sign = (o: string, p: string) => crypto.createHmac('sha256', secret).update(`${o}|${p}`).digest('hex');

  it('accepts a correct signature', () => {
    expect(isValidRazorpaySignature('order_1', 'pay_1', sign('order_1', 'pay_1'), secret)).toBe(true);
  });
  it('rejects a signature for another order/payment, wrong length and non-hex input', () => {
    expect(isValidRazorpaySignature('order_2', 'pay_1', sign('order_1', 'pay_1'), secret)).toBe(false);
    expect(isValidRazorpaySignature('order_1', 'pay_1', 'abcd', secret)).toBe(false);
    expect(isValidRazorpaySignature('order_1', 'pay_1', 'zz', secret)).toBe(false);
  });
});

// ── Order numbers ───────────────────────────────────────────────────────────

describe('order numbers', () => {
  it('has the expected shape and is effectively unique', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const n = generateOrderNumber(new Date('2026-06-01T10:00:00'));
      expect(n).toMatch(/^DM260601[A-HJ-NP-Z2-9]{8}$/);
      seen.add(n);
    }
    expect(seen.size).toBe(2000);
  });

  it('recognises the old guessable format', () => {
    expect(isLegacyOrderNumber('DM2606011234')).toBe(true);
    expect(isLegacyOrderNumber(generateOrderNumber())).toBe(false);
  });
});

// ── Input validation ────────────────────────────────────────────────────────

describe('validateAddress / validateEmail', () => {
  const ok = { fullName: 'Priya', phone: '+91 98765 43210', line1: '1 MG Road', city: 'Mumbai', state: 'MH', pincode: '400001', country: 'India' };

  it('accepts a valid Indian address', () => {
    expect(validateAddress(ok).pincode).toBe('400001');
  });
  it('rejects missing fields, bad phone and bad Indian pincode', () => {
    expect(() => validateAddress({ ...ok, city: '' })).toThrow('required');
    expect(() => validateAddress({ ...ok, phone: 'abc' })).toThrow('phone');
    expect(() => validateAddress({ ...ok, pincode: '4000' })).toThrow('pincode');
    expect(() => validateAddress(null)).toThrow(CheckoutError);
  });
  it('validates email', () => {
    expect(validateEmail('a@b.co')).toBe('a@b.co');
    expect(validateEmail('')).toBeUndefined();
    expect(() => validateEmail('not-an-email')).toThrow('email');
  });
});

// @vitest-environment node
import crypto from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const SECRET = 'test_key_secret';

// ── Mocks (declared before the handler is imported) ─────────────────────────
const inserted: Array<Record<string, unknown>> = [];
const couponUpdates: unknown[] = [];
let existingOrders: Array<{ orderNumber: string }> = [];

vi.mock('#airo/secrets', () => ({ getSecret: (k: string) => (k === 'RAZORPAY_KEY_SECRET' ? SECRET : null) }));
vi.mock('@/server/session', () => ({ getSessionUser: async () => null }));
vi.mock('@/server/rate-limit', () => ({ getClientIp: () => '1.2.3.4', isRateLimited: () => false }));
vi.mock('@/server/db/schema', () => ({
  orders: { orderNumber: 'orderNumber', paymentId: 'paymentId' },
  coupons: { id: 'id', usageCount: 'usageCount' },
}));
vi.mock('drizzle-orm', () => ({ eq: () => ({}), sql: () => ({}) }));
vi.mock('@/server/db/client', () => ({
  db: {
    select: () => ({ from: () => ({ where: async () => existingOrders }) }),
    insert: () => ({ values: async (v: Record<string, unknown>) => { inserted.push(v); } }),
    update: () => ({ set: (v: unknown) => ({ where: async () => { couponUpdates.push(v); } }) }),
  },
}));

import handler from './POST';
import { signSnapshot, type CheckoutSnapshot } from '@/server/services/checkout.service';

// ── Helpers ─────────────────────────────────────────────────────────────────
const rzpSig = (o: string, p: string, secret = SECRET) =>
  crypto.createHmac('sha256', secret).update(`${o}|${p}`).digest('hex');

const snapshot = (over: Partial<CheckoutSnapshot> = {}): CheckoutSnapshot => ({
  v: 1, rzpOrderId: 'order_REAL', orderNumber: 'DM260601ABCDEFGH', exp: Date.now() + 60_000,
  lines: [{ productSlug: 'ring', productName: 'Ring', image: '/i.jpg', goldPurity: '18K', goldColour: 'Yellow', size: '6', quantity: 1, unitPrice: 60000, lineTotal: 60000 }],
  subtotal: 60000, discount: 6000, shipping: 0, gstIncluded: 1573, total: 54000,
  couponId: 7, couponCode: 'SAVE10',
  shippingAddress: { fullName: 'Priya', phone: '9999999999', line1: 'x', city: 'c', state: 's', pincode: '400001', country: 'India' },
  guestEmail: 'p@example.com',
  ...over,
});

async function call(body: unknown) {
  let status = 200;
  let json: Record<string, unknown> = {};
  const res = {
    status(s: number) { status = s; return res; },
    json(j: Record<string, unknown>) { json = j; return res; },
  };
  await handler({ body, headers: {} } as never, res as never);
  return { status, json };
}

beforeEach(() => { inserted.length = 0; couponUpdates.length = 0; existingOrders = []; });

describe('POST /api/checkout/verify', () => {
  it('creates the order from the SIGNED snapshot and ignores client-supplied totals', async () => {
    const r = await call({
      razorpay_order_id: 'order_REAL', razorpay_payment_id: 'pay_1', razorpay_signature: rzpSig('order_REAL', 'pay_1'),
      checkoutToken: signSnapshot(snapshot(), SECRET),
      // Old-style attacker payload – must be ignored entirely.
      orderData: { totalAmount: 1, subtotal: 1, items: [{ productSlug: 'bridal-set', basePrice: 1, quantity: 1 }] },
    });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ success: true, orderNumber: 'DM260601ABCDEFGH' });
    expect(inserted).toHaveLength(1);
    expect(inserted[0].totalAmount).toBe('54000');
    expect(inserted[0].paymentStatus).toBe('paid');
    expect((inserted[0].items as Array<{ productSlug: string }>)[0].productSlug).toBe('ring');
    expect(couponUpdates).toHaveLength(1); // coupon usage counted exactly once
  });

  it('rejects a bad Razorpay signature', async () => {
    const r = await call({
      razorpay_order_id: 'order_REAL', razorpay_payment_id: 'pay_1', razorpay_signature: rzpSig('order_REAL', 'pay_1', 'wrong'),
      checkoutToken: signSnapshot(snapshot(), SECRET),
    });
    expect(r.status).toBe(400);
    expect(inserted).toHaveLength(0);
  });

  it('rejects a valid payment with no snapshot token (no order from guesses)', async () => {
    const r = await call({ razorpay_order_id: 'order_REAL', razorpay_payment_id: 'pay_1', razorpay_signature: rzpSig('order_REAL', 'pay_1') });
    expect(r.status).toBe(400);
    expect(inserted).toHaveLength(0);
  });

  it('rejects a token issued for a DIFFERENT Razorpay order (cheap payment, expensive cart)', async () => {
    const expensive = signSnapshot(snapshot({ rzpOrderId: 'order_EXPENSIVE', total: 285000 }), SECRET);
    const r = await call({
      razorpay_order_id: 'order_CHEAP', razorpay_payment_id: 'pay_9', razorpay_signature: rzpSig('order_CHEAP', 'pay_9'),
      checkoutToken: expensive,
    });
    expect(r.status).toBe(400);
    expect(inserted).toHaveLength(0);
  });

  it('rejects a forged token (total edited, signature kept)', async () => {
    const [payload, sig] = signSnapshot(snapshot(), SECRET).split('.');
    const forged = JSON.parse(Buffer.from(payload, 'base64url').toString());
    forged.total = 1;
    const r = await call({
      razorpay_order_id: 'order_REAL', razorpay_payment_id: 'pay_1', razorpay_signature: rzpSig('order_REAL', 'pay_1'),
      checkoutToken: `${Buffer.from(JSON.stringify(forged)).toString('base64url')}.${sig}`,
    });
    expect(r.status).toBe(400);
    expect(inserted).toHaveLength(0);
  });

  it('is idempotent: replaying a payment returns the same order and creates nothing new', async () => {
    existingOrders = [{ orderNumber: 'DM260601ABCDEFGH' }];
    const r = await call({
      razorpay_order_id: 'order_REAL', razorpay_payment_id: 'pay_1', razorpay_signature: rzpSig('order_REAL', 'pay_1'),
      checkoutToken: signSnapshot(snapshot(), SECRET),
    });
    expect(r.json).toMatchObject({ success: true, orderNumber: 'DM260601ABCDEFGH' });
    expect(inserted).toHaveLength(0);
    expect(couponUpdates).toHaveLength(0);
  });

  it('rejects malformed bodies', async () => {
    expect((await call(undefined)).status).toBe(400);
    expect((await call({ razorpay_order_id: 1, razorpay_payment_id: {}, razorpay_signature: [] })).status).toBe(400);
  });
});

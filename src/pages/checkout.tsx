import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link, useNavigate } from 'react-router';
import { Check, ChevronRight, Lock, Tag, X, Truck, ShieldCheck, RotateCcw, AlertCircle } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { formatPrice } from '@/lib/catalog-types';
import { computeTotals } from '@/lib/checkout-config';
import { useSession } from '@/lib/auth/auth-client';
import { checkout } from 'virtual:content';

interface Address {
  fullName: string; phone: string; line1: string; line2?: string;
  city: string; state: string; pincode: string; country: string;
}

interface CouponResult {
  id: number; code: string; type: string; value: string; discount: number; freeShipping?: boolean;
}

/** Server-priced cart (see /api/checkout/quote). The server is the only source of truth for money. */
interface Quote {
  lines: Array<{ productSlug: string; unitPrice: number; lineTotal: number }>;
  subtotal: number; discount: number; shipping: number; gstIncluded: number; total: number;
  coupon: CouponResult | null;
}

/** What we tell the server about the cart: WHAT is wanted, never what it costs. */
function toRequestItems(items: Array<{ productSlug: string; goldPurity: string; goldColour: string; size?: string; quantity: number }>) {
  return items.map((i) => ({
    productSlug: i.productSlug, goldPurity: i.goldPurity, goldColour: i.goldColour, size: i.size, quantity: i.quantity,
  }));
}

/** Read the brand gold hex from the CSS variable at runtime — never hardcode it. */
function getBrandGoldHex(): string {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--gold').trim();
  // CSS variable is stored as "39 51% 53%" (HSL channels without hsl())
  if (!raw) return '#c49a4a';
  const [h, s, l] = raw.split(' ').map((v) => parseFloat(v));
  // Convert HSL to hex for Razorpay theme
  const sn = s / 100; const ln = l / 100;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => {
    const k = (n + h / 30) % 12;
    const color = ln - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}


declare global {
  interface Window {
    Razorpay: new (opts: RazorpayOptions) => { open(): void };
  }
}

interface RazorpayOptions {
  key: string; amount: number; currency: string; name: string; description: string;
  order_id: string;
  handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
}

function StepIndicator({ current, steps }: { current: number; steps: string[] }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {steps.map((label, i) => (
        <div key={label} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all"
              style={{
                background: i < current ? 'var(--gold)' : i === current ? 'var(--plum)' : 'transparent',
                border: i >= current ? '1px solid var(--gold-border-30)' : 'none',
                color: i <= current ? 'var(--ivory)' : 'var(--plum)',
                opacity: i > current ? 0.5 : 1,
              }}
            >
              {i < current ? <Check size={14} /> : <span style={{ fontFamily: 'var(--font-sans)' }}>{i + 1}</span>}
            </div>
            <span
              className="text-[10px] tracking-widest uppercase mt-1.5 hidden sm:block"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)', opacity: i === current ? 1 : 0.45 }}
            >
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className="w-16 sm:w-24 h-px mx-2 mb-5" style={{ background: i < current ? 'var(--gold)' : 'var(--gold-border-30)' }} />
          )}
        </div>
      ))}
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="block text-[10px] tracking-widest uppercase mb-1.5 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
      {children}{required && <span className="ml-0.5 opacity-70">*</span>}
    </label>
  );
}

function Field({ label, value, onChange, placeholder, required, type = 'text', half }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; required?: boolean; type?: string; half?: boolean;
}) {
  return (
    <div className={half ? 'col-span-1' : 'col-span-2 sm:col-span-2'}>
      <FieldLabel required={required}>{label}</FieldLabel>
      <input
        type={type} value={value} onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder} required={required}
        className="w-full px-4 py-3 text-sm border outline-none transition-colors"
        style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--gold)'; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--gold-border-30)'; }}
      />
    </div>
  );
}

function OrderSummaryPanel({
  quote, quoteLoading, quoteError, coupon, couponCode, setCouponCode, onApplyCoupon, onRemoveCoupon,
  couponLoading, couponError, guestEmail, setGuestEmail, isLoggedIn, notes, setNotes,
}: {
  quote: Quote | null; quoteLoading: boolean; quoteError: string; coupon: CouponResult | null;
  couponCode: string; setCouponCode: (v: string) => void;
  onApplyCoupon: () => void; onRemoveCoupon: () => void;
  couponLoading: boolean; couponError: string;
  guestEmail: string; setGuestEmail: (v: string) => void;
  isLoggedIn: boolean; notes: string; setNotes: (v: string) => void;
}) {
  const { items } = useCartStore();
  // Until the server quote arrives, show an estimate from the prices stored in the cart.
  const estimate = computeTotals({ subtotal: items.reduce((sum, i) => sum + i.basePrice * i.quantity, 0) });
  const shown = quote ?? estimate;
  const { subtotal, discount, shipping, gstIncluded: gst, total } = shown;
  const lineFor = (index: number) => (quote && quote.lines.length === items.length ? quote.lines[index] : undefined);

  return (
    <div className="space-y-5">
      <div className="border p-5" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
        <p className="text-[11px] tracking-widest uppercase mb-4 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{checkout.orderSummaryTitle}</p>
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={item.id} className="flex gap-3 items-start">
              <img src={item.image} alt={item.productName} className="w-14 h-14 object-cover flex-shrink-0" width={56} height={56} loading="lazy" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium leading-snug truncate" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{item.productName}</p>
                <p className="text-[11px] opacity-50 mt-0.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  {item.goldPurity} · {item.goldColour}{item.size ? ` · Size ${item.size}` : ''} · Qty {item.quantity}
                </p>
              </div>
              <p className="text-xs flex-shrink-0" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{formatPrice(lineFor(index)?.lineTotal ?? item.basePrice * item.quantity)}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="border p-4" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
        {coupon ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Tag size={13} style={{ color: 'var(--gold)' }} />
              <span className="text-xs font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{coupon.code}</span>
              <span className="text-[11px] opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>−{formatPrice(coupon.discount)}</span>
            </div>
            <button onClick={onRemoveCoupon} className="opacity-50 hover:opacity-100 transition-opacity">
              <X size={14} style={{ color: 'var(--plum)' }} />
            </button>
          </div>
        ) : (
          <div>
            <div className="flex gap-2">
              <input
                value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && onApplyCoupon()}
                placeholder={checkout.couponPlaceholder}
                className="flex-1 px-3 py-2 text-xs border outline-none"
                style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
              />
              <button
                onClick={onApplyCoupon} disabled={couponLoading || !couponCode}
                className="px-4 py-2 text-[11px] tracking-widest uppercase disabled:opacity-40 transition-opacity"
                style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
              >
                {couponLoading ? '…' : checkout.couponApply}
              </button>
            </div>
            {couponError && <p className="text-[11px] mt-1.5" style={{ color: 'hsl(var(--destructive))', fontFamily: 'var(--font-sans)' }}>{couponError}</p>}
          </div>
        )}
      </div>

      <div className="border p-5 space-y-2.5" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
        {[
          { label: checkout.subtotalLabel, value: formatPrice(subtotal) },
          ...(discount > 0 ? [{ label: checkout.discountLabel, value: `−${formatPrice(discount)}`, accent: true }] : []),
          { label: checkout.shippingLabel, value: shipping === 0 ? checkout.freeShippingBadge : formatPrice(shipping) },
          { label: checkout.gstLabel, value: formatPrice(gst) },
        ].map(({ label, value, accent }) => (
          <div key={label} className="flex justify-between text-xs" style={{ fontFamily: 'var(--font-sans)', color: accent ? 'var(--gold)' : 'var(--plum)', opacity: accent ? 1 : 0.75 }}>
            <span>{label}</span><span>{value}</span>
          </div>
        ))}
        <div className="pt-2.5 border-t flex justify-between" style={{ borderColor: 'var(--gold-border-20)' }}>
          <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{checkout.totalLabel}</span>
          <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{quoteLoading && !quote ? '…' : formatPrice(total)}</span>
        </div>
        {quoteError && (
          <p className="text-[11px] pt-1" style={{ color: 'hsl(var(--destructive))', fontFamily: 'var(--font-sans)' }}>{quoteError}</p>
        )}
      </div>

      {!isLoggedIn && (
        <div className="border p-4" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
          <FieldLabel required>{checkout.guestEmailLabel}</FieldLabel>
          <input
            type="email" value={guestEmail} onChange={(e) => setGuestEmail(e.target.value)}
            placeholder={checkout.guestEmailPlaceholder}
            className="w-full px-3 py-2 text-xs border outline-none"
            style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
          />
        </div>
      )}

      <div className="border p-4" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
        <FieldLabel>{checkout.notesLabel}</FieldLabel>
        <textarea
          value={notes} onChange={(e) => setNotes(e.target.value)}
          placeholder={checkout.notesPlaceholder} rows={2}
          className="w-full px-3 py-2 text-xs border outline-none resize-none"
          style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: <Truck size={16} />, label: checkout.freeShipping, sub: checkout.freeShippingThreshold },
          { icon: <ShieldCheck size={16} />, label: checkout.securePayment, sub: checkout.securePaymentSub },
          { icon: <RotateCcw size={16} />, label: checkout.easyReturns, sub: checkout.easyReturnsSub },
        ].map(({ icon, label, sub }) => (
          <div key={label} className="text-center p-3 border" style={{ borderColor: 'var(--gold-border-15)', background: 'var(--pearl)' }}>
            <div className="flex justify-center mb-1.5 opacity-60" style={{ color: 'var(--gold)' }}>{icon}</div>
            <p className="text-[9px] tracking-widest uppercase leading-tight" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{label}</p>
            <p className="text-[9px] opacity-50 mt-0.5 leading-tight" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const { items, total: cartTotal, clearCart } = useCartStore();
  const { user } = useSession();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [address, setAddress] = useState<Address>({
    fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', country: 'India',
  });
  const [couponCode, setCouponCode] = useState('');
  const [appliedCode, setAppliedCode] = useState('');
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [quoteNonce, setQuoteNonce] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const coupon = quote?.coupon ?? null;
  const couponLoading = quoteLoading && !!appliedCode;
  // Until the server quote arrives, fall back to an estimate from the prices stored in the cart.
  const total = quote?.total ?? computeTotals({ subtotal: cartTotal() }).total;

  // Ask the server to price the cart (and validate the coupon). Re-runs whenever the
  // cart contents or the applied coupon change.
  const cartKey = JSON.stringify(toRequestItems(items));
  useEffect(() => {
    if (items.length === 0) { setQuote(null); return; }
    let cancelled = false;
    setQuoteLoading(true);
    fetch('/api/checkout/quote', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items: toRequestItems(items), couponCode: appliedCode || undefined }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          if (appliedCode) {
            // Bad/expired coupon: show why, drop it and re-price without it (effect re-runs).
            setCouponError(data.error ?? 'Could not apply coupon');
            setAppliedCode('');
          } else {
            setQuote(null);
            setQuoteError(data.error ?? 'Could not price your cart');
          }
          return;
        }
        setQuote(data as Quote);
        setQuoteError('');
      })
      .catch(() => { if (!cancelled) setQuoteError('Could not price your cart. Please check your connection.'); })
      .finally(() => { if (!cancelled) setQuoteLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartKey, appliedCode, quoteNonce]);

  useEffect(() => {
    if (user) setAddress((a) => ({ ...a, fullName: user.name ?? '' }));
  }, [user]);

  useEffect(() => {
    if (document.getElementById('razorpay-script')) return;
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  }, []);

  function applyCoupon() {
    const code = couponCode.trim();
    if (!code) return;
    setCouponError('');
    // The quote effect validates the code on the server and reports any problem via couponError.
    setAppliedCode(code);
    setCouponCode('');
  }

  function removeCoupon() { setAppliedCode(''); setCouponCode(''); setCouponError(''); }

  function validateAddress(): boolean {
    const required: (keyof Address)[] = ['fullName', 'phone', 'line1', 'city', 'state', 'pincode'];
    return required.every((k) => address[k]?.trim());
  }

  async function handlePayment() {
    if (!validateAddress()) { setPaymentError('Please fill all required address fields'); return; }
    if (!user && !guestEmail) { setPaymentError('Please enter your email for order updates'); return; }
    setPaymentLoading(true); setPaymentError('');
    try {
      const rzpRes = await fetch('/api/checkout/razorpay', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({
          items: toRequestItems(items),
          couponCode: appliedCode || undefined,
          shippingAddress: address,
          guestEmail: user ? undefined : guestEmail,
          notes: notes || undefined,
        }),
      });
      const rzpData = await rzpRes.json();
      if (!rzpRes.ok) { setPaymentError(rzpData.error ?? 'Could not initiate payment'); setPaymentLoading(false); return; }

      // The server priced the order itself. If that differs from what the customer was
      // shown (e.g. the gold rate moved), refresh the quote and ask them to confirm.
      if (quote && rzpData.total !== quote.total) {
        setQuoteNonce((n) => n + 1);
        setPaymentError(`The price was updated to ${formatPrice(rzpData.total)}. Please review the total and pay again.`);
        setPaymentLoading(false);
        return;
      }

      const options: RazorpayOptions = {
        key: rzpData.keyId, amount: rzpData.amount, currency: rzpData.currency,
        name: 'Diamonday',
        description: `Order — ${items.length} item${items.length > 1 ? 's' : ''}`,
        order_id: rzpData.orderId,
        prefill: { name: address.fullName, email: user?.email ?? guestEmail, contact: address.phone },
        // Brand gold resolved at runtime from CSS variable — no literal
        theme: { color: getBrandGoldHex() },
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/checkout/verify', {
              method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
              body: JSON.stringify({ ...response, checkoutToken: rzpData.token }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) { setPaymentError(verifyData.error ?? 'Payment verification failed'); setPaymentLoading(false); return; }
            clearCart();
            void navigate(`/order-confirmation/${verifyData.orderNumber}`);
          } catch { setPaymentError('Payment verification failed. Please contact support.'); setPaymentLoading(false); }
        },
        modal: { ondismiss: () => { setPaymentLoading(false); } },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch { setPaymentError('Something went wrong. Please try again.'); setPaymentLoading(false); }
  }

  if (items.length === 0) {
    return (
      <>
        <Helmet>
          <title>Checkout — Diamonday</title>
          <meta name="robots" content="noindex" />
        </Helmet>
        <main className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20">
          <p className="text-2xl font-light mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{checkout.emptyCart}</p>
          <p className="text-sm opacity-60 mb-8" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{checkout.emptyCartSub}</p>
          <Link to="/shop" className="px-8 py-3 text-[11px] tracking-widest uppercase" style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>
            {checkout.shopNow}
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>Checkout — Diamonday</title>
        <meta name="description" content="Secure checkout for your Diamonday jewellery order." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="py-12 px-4 max-w-6xl mx-auto">
        <h1 className="text-3xl font-light text-center mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{checkout.title}</h1>
        <div className="w-12 h-px mx-auto mb-8" style={{ background: 'var(--gold)' }} />
        <StepIndicator current={step} steps={[checkout.steps[0], checkout.steps[1], checkout.steps[2]]} />

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-10">
          <div>
            {step === 0 && (
              <div>
                <h2 className="text-xl font-light mb-6" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{checkout.deliveryTitle}</h2>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Full Name" value={address.fullName} onChange={(v) => setAddress((a) => ({ ...a, fullName: v }))} required placeholder="Priya Sharma" />
                  <Field label="Phone" value={address.phone} onChange={(v) => setAddress((a) => ({ ...a, phone: v }))} required placeholder="+91 98765 43210" type="tel" half />
                  <Field label="Address Line 1" value={address.line1} onChange={(v) => setAddress((a) => ({ ...a, line1: v }))} required placeholder="House / Flat / Street" />
                  <Field label="Address Line 2" value={address.line2 ?? ''} onChange={(v) => setAddress((a) => ({ ...a, line2: v }))} placeholder="Area / Landmark (optional)" />
                  <Field label="City" value={address.city} onChange={(v) => setAddress((a) => ({ ...a, city: v }))} required placeholder="Mumbai" half />
                  <Field label="State" value={address.state} onChange={(v) => setAddress((a) => ({ ...a, state: v }))} required placeholder="Maharashtra" half />
                  <Field label="Pincode" value={address.pincode} onChange={(v) => setAddress((a) => ({ ...a, pincode: v }))} required placeholder="400001" half />
                  <Field label="Country" value={address.country} onChange={(v) => setAddress((a) => ({ ...a, country: v }))} required placeholder="India" half />
                </div>
                <button
                  onClick={() => { if (validateAddress()) { setStep(1); setPaymentError(''); } else { setPaymentError('Please fill all required fields'); } }}
                  className="mt-8 w-full py-4 text-[12px] tracking-widest uppercase flex items-center justify-center gap-2"
                  style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
                >
                  {checkout.continueBtn} <ChevronRight size={14} />
                </button>
                {paymentError && (
                  <p className="mt-3 text-xs flex items-center gap-1.5" style={{ color: 'hsl(var(--destructive))', fontFamily: 'var(--font-sans)' }}>
                    <AlertCircle size={13} /> {paymentError}
                  </p>
                )}
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="text-xl font-light mb-6" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{checkout.reviewTitle}</h2>
                <div className="border p-5 mb-6" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                  <div className="flex justify-between items-start mb-3">
                    <p className="text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Delivery Address</p>
                    <button onClick={() => setStep(0)} className="text-[10px] tracking-widest uppercase opacity-60 hover:opacity-100" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>Edit</button>
                  </div>
                  <p className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{address.fullName}</p>
                  <p className="text-xs opacity-70 mt-0.5 leading-relaxed" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    {address.line1}{address.line2 ? `, ${address.line2}` : ''}<br />
                    {address.city}, {address.state} — {address.pincode}<br />
                    {address.country} · {address.phone}
                  </p>
                </div>
                <div className="border p-5 mb-6 space-y-4" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                  <p className="text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Items ({items.length})</p>
                  {items.map((item, index) => (
                    <div key={item.id} className="flex gap-4 items-start">
                      <img src={item.image} alt={item.productName} className="w-16 h-16 object-cover flex-shrink-0" width={64} height={64} loading="lazy" />
                      <div className="flex-1">
                        <p className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{item.productName}</p>
                        <p className="text-[11px] opacity-50 mt-0.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                          {item.goldPurity} · {item.goldColour}{item.size ? ` · Size ${item.size}` : ''} · Qty {item.quantity}
                        </p>
                        <p className="text-xs mt-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{formatPrice((quote && quote.lines.length === items.length ? quote.lines[index].lineTotal : undefined) ?? item.basePrice * item.quantity)}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setStep(0)} className="flex-1 py-4 text-[12px] tracking-widest uppercase border"
                    style={{ borderColor: 'var(--gold-border-30)', color: 'var(--plum)', fontFamily: 'var(--font-sans)', background: 'transparent' }}>
                    {checkout.backBtn}
                  </button>
                  <button onClick={() => setStep(2)} className="flex-[2] py-4 text-[12px] tracking-widest uppercase flex items-center justify-center gap-2"
                    style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>
                    {checkout.continueBtn} <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-xl font-light mb-6" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{checkout.paymentTitle}</h2>
                <div className="border p-6 mb-6 text-center" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                  <Lock size={24} className="mx-auto mb-3 opacity-60" style={{ color: 'var(--gold)' }} />
                  <p className="text-sm font-light mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>Powered by Razorpay</p>
                  <p className="text-[11px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>UPI · Cards · Net Banking · Wallets — all accepted</p>
                </div>
                {paymentError && (
                  <div className="border p-4 mb-5 flex items-start gap-3" style={{ borderColor: 'hsl(var(--destructive) / 0.3)', background: 'hsl(var(--destructive) / 0.05)' }}>
                    <AlertCircle size={16} className="flex-shrink-0 mt-0.5" style={{ color: 'hsl(var(--destructive))' }} />
                    <p className="text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'hsl(var(--destructive))' }}>{paymentError}</p>
                  </div>
                )}
                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="flex-1 py-4 text-[12px] tracking-widest uppercase border"
                    style={{ borderColor: 'var(--gold-border-30)', color: 'var(--plum)', fontFamily: 'var(--font-sans)', background: 'transparent' }}>
                    {checkout.backBtn}
                  </button>
                  <button onClick={handlePayment} disabled={paymentLoading || quoteLoading || !quote}
                    className="flex-[2] py-4 text-[12px] tracking-widest uppercase flex items-center justify-center gap-2 disabled:opacity-60 transition-opacity"
                    style={{ background: 'var(--gold)', color: 'var(--plum)', fontFamily: 'var(--font-sans)' }}>
                    <Lock size={13} />
                    {paymentLoading ? 'Processing…' : `${checkout.placeOrderBtn} ${formatPrice(total)}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          <OrderSummaryPanel
            quote={quote} quoteLoading={quoteLoading} quoteError={quoteError} coupon={coupon}
            couponCode={couponCode} setCouponCode={setCouponCode}
            onApplyCoupon={applyCoupon} onRemoveCoupon={removeCoupon}
            couponLoading={couponLoading} couponError={couponError}
            guestEmail={guestEmail} setGuestEmail={setGuestEmail}
            isLoggedIn={!!user} notes={notes} setNotes={setNotes}
          />
        </div>
      </main>
    </>
  );
}

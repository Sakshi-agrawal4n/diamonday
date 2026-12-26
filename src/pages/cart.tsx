import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Minus, Plus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/lib/cart-store';
import { useCartQuote } from '@/lib/cart-quote';
import { formatPrice } from '@/lib/catalog-types';
import { computeTotals, FREE_SHIPPING_THRESHOLD } from '@/lib/checkout-config';
import { cart } from 'virtual:content';

export default function CartPage() {
  const { items, removeItem, updateQty, total } = useCartStore();
  // Server-priced totals: the same numbers checkout charges. Until the quote
  // arrives, estimate with the shared rules from the prices stored in the cart.
  // Prices are GST-inclusive, so GST is shown as "included", never added on top.
  const { quote, error: quoteError } = useCartQuote();
  const { subtotal, shipping, gstIncluded: gst, total: grandTotal } = quote ?? computeTotals({ subtotal: total() });

  return (
    <>
      <Helmet>
        <title>Your Cart — Diamonday</title>
        <meta name="description" content="Review your Diamonday cart and proceed to checkout." />
      </Helmet>

      <main style={{ background: 'var(--ivory)' }}>
        <div
          className="py-12 text-center border-b"
          style={{ borderColor: 'var(--gold-border-20)' }}
        >
          <h1
            className="text-4xl md:text-5xl font-light"
            style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
          >
            {cart.pageTitle}
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-5 text-center px-6">
            <ShoppingBag size={48} style={{ color: 'var(--plum)', opacity: 0.2 }} />
            <p
              className="text-xl"
              style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
            >
              {cart.emptyTitle}
            </p>
            <p
              className="text-sm opacity-60"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              {cart.emptySubtitle}
            </p>
            <Link
              to="/shop"
              className="mt-2 px-8 py-3.5 text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
              style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
            >
              {cart.emptyCta}
            </Link>
          </div>
        ) : (
          <div className="max-w-[1200px] mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Items */}
            <div className="lg:col-span-2 flex flex-col gap-0">
              {/* Header row */}
              <div
                className="hidden md:grid grid-cols-[1fr_auto_auto] gap-4 pb-3 border-b text-[11px] tracking-widest uppercase opacity-60"
                style={{ borderColor: 'var(--gold-border-20)', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
              >
                <span>Product</span>
                <span className="text-center w-28">Quantity</span>
                <span className="text-right w-24">Total</span>
              </div>

              {items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-1 md:grid-cols-[1fr_auto_auto] gap-4 py-6 border-b items-center"
                  style={{ borderColor: 'var(--gold-border-15)' }}
                >
                  {/* Product */}
                  <div className="flex gap-4">
                    <Link to={`/product/${item.productSlug}`}>
                      <div className="w-24 h-24 flex-shrink-0 overflow-hidden" style={{ background: 'var(--pearl)' }}>
                        <img src={item.image} alt={item.productName} className="w-full h-full object-cover" width={96} height={96} />
                      </div>
                    </Link>
                    <div className="flex flex-col justify-center gap-1">
                      <Link to={`/product/${item.productSlug}`}>
                        <p className="text-base leading-snug hover:opacity-70 transition-opacity" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>
                          {item.productName}
                        </p>
                      </Link>
                      <p className="text-[11px] opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                        {item.goldPurity} {item.goldColour} Gold{item.size ? ` · Size ${item.size}` : ''}
                      </p>
                      <p className="text-sm mt-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                        {formatPrice(item.basePrice)}
                      </p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-[11px] tracking-widest uppercase opacity-50 hover:opacity-100 transition-opacity text-left mt-1 w-fit"
                        style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Qty */}
                  <div className="flex items-center border w-28" style={{ borderColor: 'var(--gold-border-30)' }}>
                    <button
                      onClick={() => updateQty(item.id, item.quantity - 1)}
                      className="w-9 h-9 flex items-center justify-center hover:opacity-60 transition-opacity"
                      aria-label="Decrease"
                    >
                      <Minus size={11} style={{ color: 'var(--plum)' }} />
                    </button>
                    <span className="flex-1 text-center text-sm" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQty(item.id, item.quantity + 1)}
                      className="w-9 h-9 flex items-center justify-center hover:opacity-60 transition-opacity"
                      aria-label="Increase"
                    >
                      <Plus size={11} style={{ color: 'var(--plum)' }} />
                    </button>
                  </div>

                  {/* Line total */}
                  <div className="w-24 text-right">
                    <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      {formatPrice(item.basePrice * item.quantity)}
                    </span>
                  </div>
                </div>
              ))}

              <div className="pt-4">
                <Link
                  to="/shop"
                  className="text-xs tracking-widest uppercase opacity-60 hover:opacity-100 transition-opacity flex items-center gap-1"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  {cart.continueShopping}
                </Link>
              </div>
            </div>

            {/* Order summary */}
            <div className="lg:col-span-1">
              <div
                className="border p-6 sticky top-28"
                style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}
              >
                <h2
                  className="text-sm tracking-widest uppercase mb-5"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  {cart.orderSummaryTitle}
                </h2>

                <div className="flex flex-col gap-3 mb-5">
                  <div className="flex justify-between text-sm" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    <span className="opacity-70">{cart.subtotalLabel}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    <span className="opacity-70">{cart.shippingLabel}</span>
                    <span>{shipping === 0 ? cart.shippingFree : formatPrice(shipping)}</span>
                  </div>
                  <div className="flex justify-between text-sm" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    <span className="opacity-70">{cart.gstLabel}</span>
                    <span>{formatPrice(gst)}</span>
                  </div>
                  <div
                    className="flex justify-between text-base font-medium pt-3 border-t"
                    style={{ borderColor: 'var(--gold-border-20)', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  >
                    <span>{cart.totalLabel}</span>
                    <span>{formatPrice(grandTotal)}</span>
                  </div>
                </div>

                {shipping > 0 && (
                  <p
                    className="text-[11px] opacity-60 mb-4 text-center"
                    style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  >
                    Add {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} more for free shipping
                  </p>
                )}

                {quoteError && (
                  <p className="text-[11px] mb-4 text-center" style={{ fontFamily: 'var(--font-sans)', color: 'hsl(var(--destructive))' }}>
                    {quoteError}
                  </p>
                )}

                <Link
                  to="/checkout"
                  className="flex items-center justify-center gap-2 w-full py-4 text-xs tracking-widest uppercase mb-3 transition-opacity hover:opacity-80"
                  style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
                >
                  {cart.checkoutCta} <ArrowRight size={13} />
                </Link>

                <p
                  className="text-[11px] opacity-50 text-center"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  {cart.secureNote}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

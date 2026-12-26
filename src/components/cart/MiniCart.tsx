import { useRef, useEffect } from 'react';
import { Link } from 'react-router';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCartStore } from '@/lib/cart-store';
import { formatPrice } from '@/lib/catalog-types';

export default function MiniCart() {
  const { items, isOpen, closeCart, removeItem, updateQty, formattedTotal, count } = useCartStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeCart();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closeCart]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/40 pointer-events-auto"
            onClick={closeCart}
          />
          {/* Drawer */}
          <motion.div
            ref={ref}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.3 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm flex flex-col shadow-2xl"
            style={{ background: 'var(--ivory)' }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-6 py-5 border-b"
              style={{ borderColor: 'var(--gold-border-20)' }}
            >
              <div className="flex items-center gap-2">
                <ShoppingBag size={16} style={{ color: 'var(--plum)' }} />
                <span
                  className="text-xs tracking-widest uppercase"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  Your Cart
                </span>
                {count() > 0 && (
                  <span
                    className="w-5 h-5 rounded-full text-[11px] flex items-center justify-center"
                    style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
                  >
                    {count()}
                  </span>
                )}
              </div>
              <button onClick={closeCart} aria-label="Close cart">
                <X size={18} style={{ color: 'var(--plum)' }} />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <ShoppingBag size={40} style={{ color: 'var(--plum)', opacity: 0.2 }} />
                  <p
                    className="text-sm opacity-60"
                    style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  >
                    Your cart is empty
                  </p>
                  <button
                    onClick={closeCart}
                    className="text-xs tracking-widest uppercase border-b pb-0.5"
                    style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)', borderColor: 'var(--gold)' }}
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 pb-5 border-b"
                      style={{ borderColor: 'var(--gold-border-15)' }}
                    >
                      <Link to={`/product/${item.productSlug}`} onClick={closeCart}>
                        <div
                          className="w-20 h-20 flex-shrink-0 overflow-hidden"
                          style={{ background: 'var(--pearl)' }}
                        >
                          <img
                            src={item.image}
                            alt={item.productName}
                            className="w-full h-full object-cover"
                            width={80}
                            height={80}
                          />
                        </div>
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link to={`/product/${item.productSlug}`} onClick={closeCart}>
                          <p
                            className="text-sm leading-snug mb-1 hover:opacity-70 transition-opacity"
                            style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
                          >
                            {item.productName}
                          </p>
                        </Link>
                        <p
                          className="text-[11px] opacity-60 mb-2"
                          style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                        >
                          {item.goldPurity} {item.goldColour} Gold{item.size ? ` · Size ${item.size}` : ''}
                        </p>
                        <div className="flex items-center justify-between">
                          <div
                            className="flex items-center border"
                            style={{ borderColor: 'var(--gold-border-30)' }}
                          >
                            <button
                              onClick={() => updateQty(item.id, item.quantity - 1)}
                              className="w-7 h-7 flex items-center justify-center hover:opacity-60 transition-opacity"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={10} style={{ color: 'var(--plum)' }} />
                            </button>
                            <span
                              className="w-7 text-center text-xs"
                              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                            >
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateQty(item.id, item.quantity + 1)}
                              className="w-7 h-7 flex items-center justify-center hover:opacity-60 transition-opacity"
                              aria-label="Increase quantity"
                            >
                              <Plus size={10} style={{ color: 'var(--plum)' }} />
                            </button>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className="text-sm"
                              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                            >
                              {formatPrice(item.basePrice * item.quantity)}
                            </span>
                            <button
                              onClick={() => removeItem(item.id)}
                              aria-label="Remove item"
                              className="opacity-40 hover:opacity-100 transition-opacity"
                            >
                              <X size={12} style={{ color: 'var(--plum)' }} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div
                className="px-6 py-5 border-t"
                style={{ borderColor: 'var(--gold-border-20)' }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className="text-xs tracking-widest uppercase opacity-70"
                    style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  >
                    Subtotal
                  </span>
                  <span
                    className="text-base font-medium"
                    style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  >
                    {formattedTotal()}
                  </span>
                </div>
                <p
                  className="text-[11px] opacity-50 mb-4 text-center"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  Taxes & shipping calculated at checkout
                </p>
                <Link
                  to="/cart"
                  onClick={closeCart}
                  className="block w-full py-3.5 text-center text-xs tracking-widest uppercase mb-3 transition-opacity hover:opacity-80"
                  style={{
                    background: 'var(--plum)',
                    color: 'var(--gold-light)',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  View Cart
                </Link>
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="block w-full py-3.5 text-center text-xs tracking-widest uppercase border transition-opacity hover:opacity-70"
                  style={{
                    borderColor: 'var(--plum)',
                    color: 'var(--plum)',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  Checkout
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

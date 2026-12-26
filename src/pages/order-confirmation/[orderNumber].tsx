import { useEffect, useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link, useParams } from 'react-router';
import { CheckCircle, Package, Truck, ShieldCheck, Clock } from 'lucide-react';
import { formatPrice } from '@/lib/catalog-types';
import { order_confirmation } from 'virtual:content';

interface OrderDetail {
  orderNumber: string;
  status: string;
  paymentStatus: string;
  items: Array<{ productSlug: string; productName: string; image: string; basePrice: number; goldPurity: string; goldColour: string; size?: string; quantity: number }>;
  subtotal: string;
  shippingAmount: string;
  gstAmount: string;
  totalAmount: string;
  // Full address only for the signed-in owner (or an admin); others get city/state only
  shippingAddress: { fullName?: string; phone?: string; line1?: string; line2?: string; city: string; state: string; pincode?: string; country?: string } | null;
  createdAt: string;
}

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/orders/${orderNumber}`)
      .then((r) => r.json())
      .then((data) => { setOrder(data); setLoading(false); })
      .catch(() => { setError('Could not load order details'); setLoading(false); });
  }, [orderNumber]);

  const nextSteps = [
    order_confirmation.step1,
    order_confirmation.step2,
    order_confirmation.step3,
    order_confirmation.step4,
  ];

  const stepIcons = [<CheckCircle size={16} />, <ShieldCheck size={16} />, <Package size={16} />, <Truck size={16} />];

  return (
    <>
      <Helmet>
        <title>Order Confirmed — Diamonday</title>
        <meta name="description" content="Your Diamonday order has been confirmed. Track your jewellery order and view delivery details." />
        <meta name="robots" content="noindex" />
      </Helmet>
      <main className="py-16 px-4 max-w-3xl mx-auto">
        {/* Hero */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5" style={{ background: 'hsl(var(--success) / 0.12)' }}>
            <CheckCircle size={32} style={{ color: 'hsl(var(--success))' }} />
          </div>
          <h1 className="text-3xl font-light mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{order_confirmation.title}</h1>
          <p className="text-sm opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{order_confirmation.subtitle}</p>
          {orderNumber && (
            <div className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 border" style={{ borderColor: 'var(--gold-border-30)', background: 'var(--pearl)' }}>
              <span className="text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{order_confirmation.orderNumberLabel}</span>
              <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{orderNumber}</span>
            </div>
          )}
        </div>

        {loading && (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--gold)', borderTopColor: 'transparent' }} />
          </div>
        )}

        {error && (
          <p className="text-center text-sm opacity-60 py-8" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{error}</p>
        )}

        {order && (
          <div className="space-y-6">
            {/* What happens next */}
            <div className="border p-6" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
              <p className="text-[11px] tracking-widest uppercase opacity-60 mb-5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{order_confirmation.whatNextTitle}</p>
              <div className="space-y-4">
                {nextSteps.map((step, i) => (
                  <div key={i} className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'var(--gold-border-20)', color: 'var(--gold)' }}>
                      {stepIcons[i]}
                    </div>
                    <div className="flex-1 h-px" style={{ background: 'var(--gold-border-15)' }} />
                    <p className="text-xs flex-shrink-0 max-w-[200px] text-right" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)', opacity: 0.75 }}>{step}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Order items */}
            <div className="border p-6" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
              <p className="text-[11px] tracking-widest uppercase opacity-60 mb-4" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{order_confirmation.orderSummaryTitle}</p>
              <div className="space-y-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex gap-4 items-start">
                    <img src={item.image} alt={item.productName} className="w-16 h-16 object-cover flex-shrink-0" width={64} height={64} loading="lazy" />
                    <div className="flex-1">
                      <p className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{item.productName}</p>
                      <p className="text-[11px] opacity-50 mt-0.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                        {item.goldPurity} · {item.goldColour}{item.size ? ` · Size ${item.size}` : ''} · Qty {item.quantity}
                      </p>
                    </div>
                    <p className="text-xs flex-shrink-0" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{formatPrice(item.basePrice * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 pt-4 border-t space-y-2" style={{ borderColor: 'var(--gold-border-15)' }}>
                {[
                  { label: 'Subtotal', value: formatPrice(parseFloat(order.subtotal)) },
                  // Discount isn't stored separately; it is whatever is missing between the parts and the total.
                  ...(Math.round(parseFloat(order.subtotal) + parseFloat(order.shippingAmount) - parseFloat(order.totalAmount)) > 0
                    ? [{ label: 'Discount', value: `−${formatPrice(Math.round(parseFloat(order.subtotal) + parseFloat(order.shippingAmount) - parseFloat(order.totalAmount)))}` }]
                    : []),
                  { label: 'Shipping', value: parseFloat(order.shippingAmount) === 0 ? 'Free' : formatPrice(parseFloat(order.shippingAmount)) },
                  { label: 'Includes GST (3%)', value: formatPrice(parseFloat(order.gstAmount)) },
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between text-xs opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    <span>{label}</span><span>{value}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 border-t" style={{ borderColor: 'var(--gold-border-15)' }}>
                  <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>Total</span>
                  <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{formatPrice(parseFloat(order.totalAmount))}</span>
                </div>
              </div>
            </div>

            {/* Delivery + Payment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="border p-5" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                <p className="text-[10px] tracking-widest uppercase opacity-60 mb-3" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{order_confirmation.deliveryTitle}</p>
                {order.shippingAddress?.fullName && (
                  <p className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{order.shippingAddress.fullName}</p>
                )}
                {order.shippingAddress && (
                  <p className="text-xs opacity-70 mt-1 leading-relaxed" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    {order.shippingAddress.line1 && (<>{order.shippingAddress.line1}{order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''}<br /></>)}
                    {order.shippingAddress.city}, {order.shippingAddress.state}{order.shippingAddress.pincode ? ` — ${order.shippingAddress.pincode}` : ''}
                    {order.shippingAddress.phone && (<><br />{order.shippingAddress.phone}</>)}
                  </p>
                )}
              </div>
              <div className="border p-5" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                <p className="text-[10px] tracking-widest uppercase opacity-60 mb-3" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{order_confirmation.paymentTitle}</p>
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[10px] px-2 py-0.5 tracking-widest uppercase" style={{ background: 'hsl(var(--success) / 0.12)', color: 'hsl(var(--success))', fontFamily: 'var(--font-sans)' }}>{order_confirmation.paidLabel}</span>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Clock size={12} style={{ color: 'var(--plum)', opacity: 0.4 }} />
                  <p className="text-[11px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    {new Date(order.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                  </p>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Link
                to={`/account?tab=orders`}
                className="flex-1 py-4 text-[12px] tracking-widest uppercase text-center border"
                style={{ borderColor: 'var(--gold-border-30)', color: 'var(--plum)', fontFamily: 'var(--font-sans)', background: 'transparent' }}
              >
                {order_confirmation.trackOrderBtn}
              </Link>
              <Link
                to="/shop"
                className="flex-1 py-4 text-[12px] tracking-widest uppercase text-center"
                style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
              >
                {order_confirmation.continueShopping}
              </Link>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

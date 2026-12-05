import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link, Navigate, useSearchParams } from 'react-router';
import { User, MapPin, ShoppingBag, Heart, LogOut, Plus, Trash2, Package } from 'lucide-react';
import { useSession, signOut } from '@/lib/auth/auth-client';
import { formatPrice } from '@/lib/catalog-types';
import type { Address, Order } from '@/server/db/schema';
import type { Product } from '@/lib/catalog-types';

type Tab = 'profile' | 'orders' | 'addresses' | 'wishlist';

const STATUS_COLOURS: Record<string, string> = {
  pending: '#C49A4A',
  confirmed: '#2A7A4A',
  processing: '#2A4A7A',
  shipped: '#4A2A7A',
  delivered: '#2A7A4A',
  cancelled: '#7A2A2A',
};

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-2xl font-light mb-6" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>
      {children}
    </h2>
  );
}

function EmptyState({ icon, title, sub, cta, href }: { icon: React.ReactNode; title: string; sub: string; cta: string; href: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <span style={{ color: 'var(--plum)', opacity: 0.2 }}>{icon}</span>
      <p className="text-lg" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{title}</p>
      <p className="text-sm opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{sub}</p>
      <Link
        to={href}
        className="mt-2 px-6 py-3 text-xs tracking-widest uppercase transition-opacity hover:opacity-80"
        style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
      >
        {cta}
      </Link>
    </div>
  );
}

// ── Address Form ──────────────────────────────────────────────────────────────
function AddressForm({ onSave, onCancel }: { onSave: () => void; onCancel: () => void }) {
  const [form, setForm] = useState({ label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  function set(k: string, v: string | boolean) { setForm((f) => ({ ...f, [k]: v })); }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await fetch('/api/account/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        credentials: 'include',
      });
      if (!res.ok) throw new Error((await res.json()).error ?? 'Failed');
      onSave();
    } catch (err) {
      setError(String(err));
    } finally {
      setSaving(false);
    }
  }

  const inputCls = 'w-full px-3 py-2.5 text-sm border outline-none focus:border-current transition-colors';

  return (
    <form onSubmit={handleSubmit} className="border p-6 mb-6" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
      <h3 className="text-base mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>New Address</h3>
      {error && <p className="text-xs text-red-600 mb-3">{error}</p>}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Label</label>
          <select className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.label} onChange={(e) => set('label', e.target.value)}>
            {['Home', 'Work', 'Other'].map((l) => <option key={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Full Name *</label>
          <input required className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.fullName} onChange={(e) => set('fullName', e.target.value)} placeholder="As on ID" />
        </div>
        <div>
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Phone *</label>
          <input required className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="+91 98765 43210" />
        </div>
        <div>
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Pincode *</label>
          <input required className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.pincode} onChange={(e) => set('pincode', e.target.value)} placeholder="400001" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Address Line 1 *</label>
          <input required className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.line1} onChange={(e) => set('line1', e.target.value)} placeholder="Flat / House No., Street" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Address Line 2</label>
          <input className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.line2} onChange={(e) => set('line2', e.target.value)} placeholder="Landmark, Area (optional)" />
        </div>
        <div>
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>City *</label>
          <input required className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.city} onChange={(e) => set('city', e.target.value)} placeholder="Mumbai" />
        </div>
        <div>
          <label className="block text-[11px] tracking-widest uppercase mb-1 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>State *</label>
          <input required className={inputCls} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.state} onChange={(e) => set('state', e.target.value)} placeholder="Maharashtra" />
        </div>
      </div>
      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input type="checkbox" checked={form.isDefault} onChange={(e) => set('isDefault', e.target.checked)} />
        <span className="text-xs opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Set as default address</span>
      </label>
      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 text-xs tracking-widest uppercase transition-opacity hover:opacity-80 disabled:opacity-50"
          style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
        >
          {saving ? 'Saving…' : 'Save Address'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-2.5 text-xs tracking-widest uppercase border transition-opacity hover:opacity-60"
          style={{ borderColor: 'var(--gold-border-30)', color: 'var(--plum)', fontFamily: 'var(--font-sans)' }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

// ── Main Account Page ─────────────────────────────────────────────────────────
export default function AccountPage() {
  const { user, isPending } = useSession();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<Tab>(() => {
    const t = searchParams.get('tab');
    return t === 'orders' || t === 'addresses' || t === 'wishlist' ? t : 'profile';
  });
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<Product[]>([]);
  const [showAddressForm, setShowAddressForm] = useState(false);

  useEffect(() => {
    if (!user) return;
    // Load all data in parallel
    Promise.all([
      fetch('/api/account/addresses', { credentials: 'include' }).then((r) => r.json()),
      fetch('/api/account/orders', { credentials: 'include' }).then((r) => r.json()),
      fetch('/api/account/wishlist', { credentials: 'include' }).then((r) => r.json()),
    ]).then(([addr, ord, wish]) => {
      setAddresses(Array.isArray(addr) ? addr : []);
      setOrders(Array.isArray(ord) ? ord : []);
      setWishlistProducts(Array.isArray(wish) ? wish : []);
    }).catch(() => {});
  }, [user]);

  async function deleteAddress(id: number) {
    await fetch(`/api/account/addresses/${id}`, { method: 'DELETE', credentials: 'include' });
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  }

  if (isPending) {
    return (
      <main style={{ background: 'var(--ivory)', minHeight: '60vh' }} className="flex items-center justify-center">
        <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--gold)', borderTopColor: 'transparent' }} />
      </main>
    );
  }

  if (!user) {
    const qs = searchParams.toString();
    const back = encodeURIComponent(`/account${qs ? `?${qs}` : ''}`);
    return <Navigate to={`/login?from=${back}`} replace />;
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User size={15} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={15} /> },
    { id: 'addresses', label: 'Addresses', icon: <MapPin size={15} /> },
    { id: 'wishlist', label: 'Wishlist', icon: <Heart size={15} /> },
  ];

  return (
    <>
      <Helmet>
        <title>My Account — Diamonday</title>
        <meta name="description" content="Manage your Diamonday account — view orders, saved addresses, wishlist and profile." />
        <meta name="robots" content="noindex" />
      </Helmet>

      <main style={{ background: 'var(--ivory)' }}>
        {/* Page header */}
        <div className="py-10 text-center border-b" style={{ borderColor: 'var(--gold-border-20)' }}>
          <p className="text-[11px] tracking-widest uppercase opacity-60 mb-2" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
            My Account
          </p>
          <h1 className="text-4xl font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>
            {user.name ?? user.email}
          </h1>
        </div>

        <div className="max-w-[1100px] mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-8">
          {/* Sidebar nav */}
          <aside>
            <nav aria-label="Account navigation" className="flex flex-row lg:flex-col gap-1">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className="flex items-center gap-2.5 px-4 py-3 text-xs tracking-widest uppercase text-left transition-colors w-full"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    background: tab === t.id ? 'var(--plum)' : 'transparent',
                    color: tab === t.id ? 'var(--gold-light)' : 'var(--plum)',
                    borderLeft: tab === t.id ? '2px solid var(--gold)' : '2px solid transparent',
                  }}
                >
                  {t.icon}
                  <span className="hidden lg:inline">{t.label}</span>
                </button>
              ))}
              <button
                onClick={() => signOut().then(() => window.location.href = '/')}
                className="flex items-center gap-2.5 px-4 py-3 text-xs tracking-widest uppercase text-left transition-opacity hover:opacity-60 mt-4 lg:mt-auto"
                style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)', borderLeft: '2px solid transparent' }}
              >
                <LogOut size={15} />
                <span className="hidden lg:inline">Sign Out</span>
              </button>
            </nav>
          </aside>

          {/* Content */}
          <div>
            {/* ── Profile ── */}
            {tab === 'profile' && (
              <div>
                <SectionHeading>Profile</SectionHeading>
                <div className="border p-6 mb-6" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      { label: 'Name', value: user.name ?? '—' },
                      { label: 'Email', value: user.email },
                      { label: 'Member Since', value: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long' }) : '—' },
                      { label: 'Account Type', value: (user as { isAdmin?: boolean }).isAdmin ? 'Administrator' : 'Customer' },
                    ].map((f) => (
                      <div key={f.label}>
                        <p className="text-[11px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{f.label}</p>
                        <p className="text-sm" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{f.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Quick stats */}
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { label: 'Orders', value: orders.length },
                    { label: 'Addresses', value: addresses.length },
                    { label: 'Wishlist', value: wishlistProducts.length },
                  ].map((s) => (
                    <div key={s.label} className="border p-5 text-center" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                      <p className="text-3xl font-light mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{s.value}</p>
                      <p className="text-[11px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Orders ── */}
            {tab === 'orders' && (
              <div>
                <SectionHeading>Order History</SectionHeading>
                {orders.length === 0 ? (
                  <EmptyState icon={<Package size={48} />} title="No orders yet" sub="Your order history will appear here." cta="Start Shopping" href="/shop" />
                ) : (
                  <div className="flex flex-col gap-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border p-5" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <p className="text-xs font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>#{order.orderNumber}</p>
                            <p className="text-[11px] opacity-60 mt-0.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                              {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className="px-2.5 py-1 text-[11px] tracking-widest uppercase"
                              style={{ background: STATUS_COLOURS[order.status ?? 'pending'] + '20', color: STATUS_COLOURS[order.status ?? 'pending'], fontFamily: 'var(--font-sans)' }}
                            >
                              {order.status}
                            </span>
                            <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                              {formatPrice(parseFloat(String(order.totalAmount)))}
                            </span>
                          </div>
                        </div>
                        {/* Items preview */}
                        {Array.isArray(order.items) && order.items.length > 0 && (
                          <div className="flex gap-2 flex-wrap">
                            {(order.items as Array<{ image: string; productName: string; quantity: number }>).slice(0, 3).map((item, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                                <div className="w-10 h-10 overflow-hidden flex-shrink-0" style={{ background: 'var(--pearl)' }}>
                                  <img src={item.image} alt={item.productName} className="w-full h-full object-cover" width={40} height={40} />
                                </div>
                                <span>{item.productName} ×{item.quantity}</span>
                              </div>
                            ))}
                            {(order.items as unknown[]).length > 3 && (
                              <span className="text-xs opacity-50 self-center" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                                +{(order.items as unknown[]).length - 3} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Addresses ── */}
            {tab === 'addresses' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <SectionHeading>Saved Addresses</SectionHeading>
                  {!showAddressForm && (
                    <button
                      onClick={() => setShowAddressForm(true)}
                      className="flex items-center gap-1.5 px-4 py-2 text-xs tracking-widest uppercase border transition-opacity hover:opacity-70"
                      style={{ borderColor: 'var(--gold-border-30)', color: 'var(--plum)', fontFamily: 'var(--font-sans)' }}
                    >
                      <Plus size={12} /> Add New
                    </button>
                  )}
                </div>
                {showAddressForm && (
                  <AddressForm
                    onSave={() => {
                      setShowAddressForm(false);
                      fetch('/api/account/addresses', { credentials: 'include' }).then((r) => r.json()).then((d) => setAddresses(Array.isArray(d) ? d : []));
                    }}
                    onCancel={() => setShowAddressForm(false)}
                  />
                )}
                {addresses.length === 0 && !showAddressForm ? (
                  <EmptyState icon={<MapPin size={48} />} title="No saved addresses" sub="Add an address to speed up checkout." cta="Add Address" href="#" />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div key={addr.id} className="border p-5 relative" style={{ borderColor: addr.isDefault ? 'var(--gold)' : 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                        {addr.isDefault && (
                          <span className="absolute top-3 right-3 text-[10px] tracking-widest uppercase px-2 py-0.5" style={{ background: 'var(--gold)', color: 'white', fontFamily: 'var(--font-sans)' }}>
                            Default
                          </span>
                        )}
                        <p className="text-[11px] tracking-widest uppercase opacity-60 mb-2" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{addr.label}</p>
                        <p className="text-sm font-medium mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{addr.fullName}</p>
                        <p className="text-xs opacity-70 leading-relaxed" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                          {addr.line1}{addr.line2 ? ', ' + addr.line2 : ''}<br />
                          {addr.city}, {addr.state} — {addr.pincode}<br />
                          {addr.phone}
                        </p>
                        <button
                          onClick={() => deleteAddress(addr.id)}
                          className="mt-3 flex items-center gap-1 text-[11px] tracking-widest uppercase opacity-40 hover:opacity-80 transition-opacity"
                          style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                        >
                          <Trash2 size={11} /> Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── Wishlist ── */}
            {tab === 'wishlist' && (
              <div>
                <SectionHeading>Wishlist</SectionHeading>
                {wishlistProducts.length === 0 ? (
                  <EmptyState icon={<Heart size={48} />} title="Your wishlist is empty" sub="Save pieces you love and find them here." cta="Explore Collections" href="/shop" />
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                    {wishlistProducts.map((p) => (
                      <Link key={p.id} to={`/product/${p.slug}`} className="group block">
                        <div className="aspect-square overflow-hidden mb-3" style={{ background: 'var(--pearl)' }}>
                          <img
                            src={Array.isArray(p.images) ? p.images[0] : ''}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            width={300}
                            height={300}
                          />
                        </div>
                        <p className="text-sm leading-snug mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{p.name}</p>
                        <p className="text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>{formatPrice(parseFloat(String(p.basePrice)))}</p>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </>
  );
}

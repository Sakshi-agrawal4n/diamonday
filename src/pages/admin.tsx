import { useState, useEffect } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Navigate } from 'react-router';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Tag, Settings, Image,
  FolderOpen, Plus, Pencil, Trash2, Check, X, ChevronDown, RefreshCw, LogOut,
} from 'lucide-react';
import { useSession, signOut } from '@/lib/auth/auth-client';
import { useGoldRates } from '@/lib/use-live-price';
import { useAdminFetch, adminFetch } from '@/lib/admin-hooks';
import { formatPrice } from '@/lib/catalog-types';
import type { Product, Category, Order, Coupon, PricingConfig, Banner } from '@/server/db/schema';
import { admin as adminContent } from 'virtual:content';

type AdminTab = 'dashboard' | 'products' | 'categories' | 'orders' | 'customers' | 'coupons' | 'pricing' | 'banners';

// ── Shared UI ─────────────────────────────────────────────────────────────────
function AdminCard({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`border p-5 ${className}`} style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
      {children}
    </div>
  );
}

function AdminBtn({ onClick, children, variant = 'primary', size = 'sm', disabled = false, type = 'button' }: {
  onClick?: () => void; children: React.ReactNode; variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'xs'; disabled?: boolean; type?: 'button' | 'submit';
}) {
  const base = 'inline-flex items-center gap-1.5 tracking-widest uppercase transition-opacity disabled:opacity-40 cursor-pointer';
  const sizes = { sm: 'px-4 py-2 text-[11px]', xs: 'px-2.5 py-1.5 text-[10px]' };
  const variantStyles: Record<string, React.CSSProperties> = {
    primary: { background: 'var(--plum)', color: 'var(--gold-light)' },
    ghost: { background: 'transparent', color: 'var(--plum)', border: '1px solid var(--gold-border-30)' },
    danger: { background: 'var(--plum)', color: 'hsl(var(--destructive))' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${sizes[size]}`} style={{ fontFamily: 'var(--font-sans)', ...variantStyles[variant] }}>
      {children}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colours: Record<string, string> = {
    pending: 'var(--gold)', confirmed: '#2A7A4A', processing: '#2A4A7A',
    shipped: '#4A2A7A', delivered: '#2A7A4A', cancelled: '#7A2A2A',
    paid: '#2A7A4A', failed: '#7A2A2A', active: '#2A7A4A', inactive: '#7A2A2A',
    admin: 'var(--gold)', customer: 'var(--plum)', hero: 'var(--gold)', category: 'var(--plum)', promotional: '#4A2A7A',
  };
  const c = colours[status] ?? 'var(--plum)';
  return (
    <span className="px-2 py-0.5 text-[10px] tracking-widest uppercase" style={{ background: 'var(--gold-border-20)', color: c, fontFamily: 'var(--font-sans)' }}>
      {status}
    </span>
  );
}

function TableHead({ cols }: { cols: string[] }) {
  return (
    <thead>
      <tr style={{ borderBottom: '1px solid var(--gold-border-20)' }}>
        {cols.map((c) => (
          <th key={c} className="text-left py-2 px-3 text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{c}</th>
        ))}
      </tr>
    </thead>
  );
}

function Spinner() {
  return <div className="w-5 h-5 border-2 rounded-full animate-spin mx-auto my-8" style={{ borderColor: 'var(--gold)', borderTopColor: 'transparent' }} />;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-xl font-light mb-5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{children}</h2>;
}

// ── Dashboard Overview ────────────────────────────────────────────────────────
function DashboardTab() {
  const { data: stats, loading } = useAdminFetch<{ products: number; orders: number; revenue: string; customers: number; coupons: number }>('/api/admin/stats');
  const { data: recentOrders, loading: ordLoading } = useAdminFetch<Order[]>('/api/admin/orders?limit=5');

  if (loading) return <Spinner />;
  return (
    <div>
      <SectionTitle>Overview</SectionTitle>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Products', value: stats?.products ?? 0 },
          { label: 'Orders', value: stats?.orders ?? 0 },
          { label: 'Revenue', value: stats ? formatPrice(parseFloat(String(stats.revenue))) : '—' },
          { label: 'Customers', value: stats?.customers ?? 0 },
        ].map((s) => (
          <AdminCard key={s.label}>
            <p className="text-2xl font-light mb-1" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{s.value}</p>
            <p className="text-[11px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{s.label}</p>
          </AdminCard>
        ))}
      </div>
      <SectionTitle>Recent Orders</SectionTitle>
      {ordLoading ? <Spinner /> : (
        <AdminCard>
          <table className="w-full text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
            <TableHead cols={['Order #', 'Amount', 'Status', 'Payment', 'Date']} />
            <tbody>
              {(recentOrders ?? []).map((o) => (
                <tr key={o.id} style={{ borderBottom: '1px solid var(--gold-border-15)' }}>
                  <td className="py-2.5 px-3 font-medium">{o.orderNumber}</td>
                  <td className="py-2.5 px-3">{formatPrice(parseFloat(String(o.totalAmount)))}</td>
                  <td className="py-2.5 px-3"><StatusBadge status={o.status ?? 'pending'} /></td>
                  <td className="py-2.5 px-3"><StatusBadge status={o.paymentStatus ?? 'pending'} /></td>
                  <td className="py-2.5 px-3 opacity-60">{o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : ''}</td>
                </tr>
              ))}
              {!recentOrders?.length && <tr><td colSpan={5} className="py-6 text-center opacity-40">No orders yet</td></tr>}
            </tbody>
          </table>
        </AdminCard>
      )}
    </div>
  );
}

// ── Products Tab ──────────────────────────────────────────────────────────────
function ProductsTab() {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const { data: products, loading, reload } = useAdminFetch<Product[]>(`/api/admin/products?search=${query}`, [query]);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  async function save() {
    setSaving(true); setErr('');
    try {
      if (editing?.id) {
        await adminFetch(`/api/admin/products/${editing.id}`, 'PUT', editing);
      } else {
        await adminFetch('/api/admin/products', 'POST', editing);
      }
      setEditing(null); reload();
    } catch (e) { setErr(String(e)); }
    finally { setSaving(false); }
  }

  async function del(id: number) {
    if (!confirm('Delete this product?')) return;
    await adminFetch(`/api/admin/products/${id}`, 'DELETE');
    reload();
  }

  function field(k: keyof Product, label: string, type = 'text') {
    return (
      <div key={k}>
        <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{label}</label>
        <input
          type={type}
          value={String(editing?.[k] ?? '')}
          onChange={(e) => setEditing((p) => ({ ...p, [k]: e.target.value }))}
          className="w-full px-3 py-2 text-xs border outline-none"
          style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <SectionTitle>Products</SectionTitle>
        <AdminBtn onClick={() => setEditing({ images: [], availablePurities: ['14K','18K'], availableColours: ['Yellow','White','Rose'] })}><Plus size={12} /> Add Product</AdminBtn>
      </div>
      <div className="flex gap-2 mb-4">
        <input
          value={search} onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && setQuery(search)}
          placeholder="Search products…"
          className="flex-1 px-3 py-2 text-xs border outline-none"
          style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        />
        <AdminBtn onClick={() => setQuery(search)} variant="ghost"><RefreshCw size={11} /></AdminBtn>
      </div>

      {editing && (
        <AdminCard className="mb-6">
          <h3 className="text-sm mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{editing.id ? 'Edit Product' : 'New Product'}</h3>
          {err && <p className="text-xs mb-3" style={{ color: 'hsl(var(--destructive))' }}>{err}</p>}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
            {field('name', 'Name *')}
            {field('slug', 'Slug *')}
            {field('categorySlug', 'Category Slug *')}
            {field('basePrice', 'Base Price (₹) *', 'number')}
            {field('originalPrice', 'Original Price (₹)', 'number')}
            {field('goldPurity', 'Gold Purity')}
            {field('goldColour', 'Gold Colour')}
            {field('diamondCarat', 'Diamond Carat', 'number')}
            {field('diamondQuality', 'Diamond Quality')}
            {field('gemstoneType', 'Gemstone Type')}
            {field('metalWeight', 'Metal Weight (g)', 'number')}
            {field('badge', 'Badge')}
          </div>
          <div className="mb-3">
            <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Description</label>
            <textarea
              value={editing.description ?? ''}
              onChange={(e) => setEditing((p) => ({ ...p, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 text-xs border outline-none resize-none"
              style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            />
          </div>
          <div className="mb-3">
            <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Images (comma-separated URLs)</label>
            <input
              value={Array.isArray(editing.images) ? editing.images.join(', ') : ''}
              onChange={(e) => setEditing((p) => ({ ...p, images: e.target.value.split(',').map((s) => s.trim()).filter(Boolean) }))}
              className="w-full px-3 py-2 text-xs border outline-none"
              style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            />
          </div>
          <div className="flex flex-wrap gap-4 mb-4">
            {(['isNewArrival', 'isBestSeller', 'isFeatured', 'isActive', 'inStock'] as const).map((k) => (
              <label key={k} className="flex items-center gap-2 text-xs cursor-pointer" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                <input type="checkbox" checked={!!editing[k]} onChange={(e) => setEditing((p) => ({ ...p, [k]: e.target.checked }))} />
                {k.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())}
              </label>
            ))}
          </div>
          <div className="flex gap-2">
            <AdminBtn onClick={save} disabled={saving}><Check size={11} /> {saving ? 'Saving…' : 'Save'}</AdminBtn>
            <AdminBtn onClick={() => setEditing(null)} variant="ghost"><X size={11} /> Cancel</AdminBtn>
          </div>
        </AdminCard>
      )}

      {loading ? <Spinner /> : (
        <AdminCard>
          <table className="w-full text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
            <TableHead cols={['Name', 'Category', 'Price', 'Status', 'Flags', 'Actions']} />
            <tbody>
              {(products ?? []).map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--gold-border-15)' }}>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-2">
                      {Array.isArray(p.images) && p.images[0] && <img src={p.images[0]} alt="" className="w-8 h-8 object-cover flex-shrink-0" width={32} height={32} />}
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 opacity-70">{p.categorySlug}</td>
                  <td className="py-2.5 px-3">{formatPrice(parseFloat(String(p.basePrice)))}</td>
                  <td className="py-2.5 px-3"><StatusBadge status={p.isActive ? 'active' : 'inactive'} /></td>
                  <td className="py-2.5 px-3">
                    <div className="flex gap-1 flex-wrap">
                      {p.isNewArrival && <span className="text-[9px] px-1.5 py-0.5" style={{ background: 'var(--gold-border-20)', color: 'var(--gold)' }}>New</span>}
                      {p.isBestSeller && <span className="text-[9px] px-1.5 py-0.5" style={{ background: 'var(--gold-border-20)', color: 'var(--gold)' }}>Best</span>}
                      {p.isFeatured && <span className="text-[9px] px-1.5 py-0.5" style={{ background: 'var(--gold-border-20)', color: 'var(--gold)' }}>Featured</span>}
                    </div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex gap-1">
                      <AdminBtn size="xs" variant="ghost" onClick={() => setEditing({ ...p })}><Pencil size={10} /></AdminBtn>
                      <AdminBtn size="xs" variant="danger" onClick={() => del(p.id)}><Trash2 size={10} /></AdminBtn>
                    </div>
                  </td>
                </tr>
              ))}
              {!products?.length && <tr><td colSpan={6} className="py-6 text-center opacity-40">No products found</td></tr>}
            </tbody>
          </table>
        </AdminCard>
      )}
    </div>
  );
}

// ── Orders Tab ────────────────────────────────────────────────────────────────
function OrdersTab() {
  const [statusFilter, setStatusFilter] = useState('');
  const { data: orders, loading, reload } = useAdminFetch<Order[]>(`/api/admin/orders?status=${statusFilter}`, [statusFilter]);
  const [updating, setUpdating] = useState<number | null>(null);

  async function updateStatus(id: number, status: string) {
    setUpdating(id);
    await adminFetch(`/api/admin/orders/${id}`, 'PATCH', { status });
    setUpdating(null); reload();
  }

  const statuses = ['', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <SectionTitle>Orders</SectionTitle>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs border outline-none"
          style={{ borderColor: 'var(--gold-border-30)', background: 'var(--pearl)', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        >
          {statuses.map((s) => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
      </div>
      {loading ? <Spinner /> : (
        <AdminCard>
          <div className="overflow-x-auto">
            <table className="w-full text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
              <TableHead cols={['Order #', 'Customer', 'Amount', 'Items', 'Status', 'Payment', 'Date', 'Actions']} />
              <tbody>
                {(orders ?? []).map((o) => (
                  <tr key={o.id} style={{ borderBottom: '1px solid var(--gold-border-15)' }}>
                    <td className="py-2.5 px-3 font-medium">{o.orderNumber}</td>
                    <td className="py-2.5 px-3 opacity-70 max-w-[120px] truncate">{o.guestEmail ?? o.userId?.slice(0, 8) ?? '—'}</td>
                    <td className="py-2.5 px-3">{formatPrice(parseFloat(String(o.totalAmount)))}</td>
                    <td className="py-2.5 px-3 opacity-70">{Array.isArray(o.items) ? o.items.length : 0}</td>
                    <td className="py-2.5 px-3"><StatusBadge status={o.status ?? 'pending'} /></td>
                    <td className="py-2.5 px-3"><StatusBadge status={o.paymentStatus ?? 'pending'} /></td>
                    <td className="py-2.5 px-3 opacity-60">{o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : ''}</td>
                    <td className="py-2.5 px-3">
                      <div className="relative group">
                        <AdminBtn size="xs" variant="ghost" disabled={updating === o.id}>
                          <ChevronDown size={10} /> Update
                        </AdminBtn>
                        <div className="absolute right-0 top-full z-10 hidden group-hover:block" style={{ background: 'var(--pearl)', border: '1px solid var(--gold-border-20)', minWidth: 120 }}>
                          {['confirmed','processing','shipped','delivered','cancelled'].map((s) => (
                            <button key={s} onClick={() => updateStatus(o.id, s)}
                              className="block w-full text-left px-3 py-2 text-[10px] tracking-widest uppercase hover:opacity-70"
                              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
                {!orders?.length && <tr><td colSpan={8} className="py-6 text-center opacity-40">No orders found</td></tr>}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
}

// ── Customers Tab ─────────────────────────────────────────────────────────────
function CustomersTab() {
  const { data: customers, loading, reload } = useAdminFetch<Array<{ id: string; name: string | null; email: string; isAdmin: boolean | null; createdAt: Date | null }>>('/api/admin/customers');

  async function toggleAdmin(id: string, current: boolean | null) {
    await adminFetch(`/api/admin/customers/${id}`, 'PATCH', { isAdmin: !current });
    reload();
  }

  return (
    <div>
      <SectionTitle>Customers</SectionTitle>
      {loading ? <Spinner /> : (
        <AdminCard>
          <table className="w-full text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
            <TableHead cols={['Name', 'Email', 'Role', 'Joined', 'Actions']} />
            <tbody>
              {(customers ?? []).map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--gold-border-15)' }}>
                  <td className="py-2.5 px-3 font-medium">{c.name ?? '—'}</td>
                  <td className="py-2.5 px-3 opacity-70">{c.email}</td>
                  <td className="py-2.5 px-3"><StatusBadge status={c.isAdmin ? 'admin' : 'customer'} /></td>
                  <td className="py-2.5 px-3 opacity-60">{c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : ''}</td>
                  <td className="py-2.5 px-3">
                    <AdminBtn size="xs" variant="ghost" onClick={() => toggleAdmin(c.id, c.isAdmin)}>
                      {c.isAdmin ? 'Remove Admin' : 'Make Admin'}
                    </AdminBtn>
                  </td>
                </tr>
              ))}
              {!customers?.length && <tr><td colSpan={5} className="py-6 text-center opacity-40">No customers yet</td></tr>}
            </tbody>
          </table>
        </AdminCard>
      )}
    </div>
  );
}

// ── Coupons Tab ───────────────────────────────────────────────────────────────
function CouponsTab() {
  const { data: coupons, loading, reload } = useAdminFetch<Coupon[]>('/api/admin/coupons');
  const [form, setForm] = useState({ code: '', description: '', type: 'percent', value: '', minOrderAmount: '', maxDiscount: '', usageLimit: '', expiresAt: '' });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');
  const [showForm, setShowForm] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setErr('');
    try {
      await adminFetch('/api/admin/coupons', 'POST', form);
      setShowForm(false); setForm({ code: '', description: '', type: 'percent', value: '', minOrderAmount: '', maxDiscount: '', usageLimit: '', expiresAt: '' });
      reload();
    } catch (ex) { setErr(String(ex)); }
    finally { setSaving(false); }
  }

  async function toggle(id: number, isActive: boolean | null) {
    await adminFetch(`/api/admin/coupons/${id}`, 'PATCH', { isActive: !isActive });
    reload();
  }

  async function del(id: number) {
    if (!confirm('Delete coupon?')) return;
    await adminFetch(`/api/admin/coupons/${id}`, 'DELETE');
    reload();
  }

  const inp = 'w-full px-3 py-2 text-xs border outline-none';
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <SectionTitle>Coupons</SectionTitle>
        <AdminBtn onClick={() => setShowForm((v) => !v)}><Plus size={12} /> New Coupon</AdminBtn>
      </div>
      {showForm && (
        <AdminCard className="mb-6">
          <h3 className="text-sm mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>Create Coupon</h3>
          {err && <p className="text-xs mb-3" style={{ color: 'hsl(var(--destructive))' }}>{err}</p>}
          <form onSubmit={save}>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3">
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Code *</label>
                <input required className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="DIWALI20" />
              </div>
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Type *</label>
                <select required className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                  <option value="percent">Percent Off</option>
                  <option value="flat">Flat Amount Off</option>
                  <option value="free_shipping">Free Shipping</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Value *</label>
                <input required type="number" className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} placeholder={form.type === 'percent' ? '20' : '500'} />
              </div>
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Min Order (₹)</label>
                <input type="number" className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.minOrderAmount} onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: e.target.value }))} placeholder="0" />
              </div>
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Max Discount (₹)</label>
                <input type="number" className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.maxDiscount} onChange={(e) => setForm((f) => ({ ...f, maxDiscount: e.target.value }))} placeholder="Optional cap" />
              </div>
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Usage Limit</label>
                <input type="number" className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.usageLimit} onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))} placeholder="Unlimited" />
              </div>
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Expires At</label>
                <input type="datetime-local" className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Description</label>
                <input className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Diwali 20% off" />
              </div>
            </div>
            <div className="flex gap-2">
              <AdminBtn type="submit" disabled={saving}><Check size={11} /> {saving ? 'Saving…' : 'Create'}</AdminBtn>
              <AdminBtn onClick={() => setShowForm(false)} variant="ghost"><X size={11} /> Cancel</AdminBtn>
            </div>
          </form>
        </AdminCard>
      )}
      {loading ? <Spinner /> : (
        <AdminCard>
          <div className="overflow-x-auto">
            <table className="w-full text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
              <TableHead cols={['Code', 'Type', 'Value', 'Min Order', 'Used', 'Status', 'Expires', 'Actions']} />
              <tbody>
                {(coupons ?? []).map((c) => (
                  <tr key={c.id} style={{ borderBottom: '1px solid var(--gold-border-15)' }}>
                    <td className="py-2.5 px-3 font-medium">{c.code}</td>
                    <td className="py-2.5 px-3 opacity-70">{c.type}</td>
                    <td className="py-2.5 px-3">{c.type === 'percent' ? `${c.value}%` : c.type === 'flat' ? formatPrice(parseFloat(String(c.value))) : 'Free Ship'}</td>
                    <td className="py-2.5 px-3 opacity-70">{c.minOrderAmount ? formatPrice(parseFloat(String(c.minOrderAmount))) : '—'}</td>
                    <td className="py-2.5 px-3 opacity-70">{c.usageCount ?? 0}{c.usageLimit ? `/${c.usageLimit}` : ''}</td>
                    <td className="py-2.5 px-3"><StatusBadge status={c.isActive ? 'active' : 'inactive'} /></td>
                    <td className="py-2.5 px-3 opacity-60">{c.expiresAt ? new Date(c.expiresAt).toLocaleDateString('en-IN') : '—'}</td>
                    <td className="py-2.5 px-3">
                      <div className="flex gap-1">
                        <AdminBtn size="xs" variant="ghost" onClick={() => toggle(c.id, c.isActive)}>{c.isActive ? 'Disable' : 'Enable'}</AdminBtn>
                        <AdminBtn size="xs" variant="danger" onClick={() => del(c.id)}><Trash2 size={10} /></AdminBtn>
                      </div>
                    </td>
                  </tr>
                ))}
                {!coupons?.length && <tr><td colSpan={8} className="py-6 text-center opacity-40">No coupons yet</td></tr>}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </div>
  );
}

// ── Pricing Tab ───────────────────────────────────────────────────────────────
const DEFAULT_PRICING = [
  { key: 'gold_rate_22k', label: 'Gold Rate 22K (₹/gram)', value: '6500', isGoldRate: true },
  { key: 'gold_rate_18k', label: 'Gold Rate 18K (₹/gram)', value: '5400', isGoldRate: true },
  { key: 'gold_rate_14k', label: 'Gold Rate 14K (₹/gram)', value: '4200', isGoldRate: true },
  { key: 'diamond_rate_per_carat', label: 'Diamond Rate (₹/carat)', value: '25000', isGoldRate: false },
  { key: 'making_charges_percent', label: 'Making Charges (%)', value: '12', isGoldRate: false },
  { key: 'wastage_percent', label: 'Wastage (%)', value: '5', isGoldRate: false },
  { key: 'gst_percent', label: 'GST (%)', value: '3', isGoldRate: false },
  { key: 'gemstone_rate_per_carat', label: 'Gemstone Rate (₹/carat)', value: '3000', isGoldRate: false },
];

function PricingTab() {
  const { data: configs, loading, reload } = useAdminFetch<PricingConfig[]>('/api/admin/pricing');
  const { rates: liveRates, loading: ratesLoading } = useGoldRates();
  const [values, setValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (configs) {
      const map: Record<string, string> = {};
      configs.forEach((c) => { map[c.key] = c.value; });
      setValues(map);
    }
  }, [configs]);

  async function save() {
    setSaving(true);
    const updates = DEFAULT_PRICING.map((d) => ({ key: d.key, value: values[d.key] ?? d.value, label: d.label }));
    await adminFetch('/api/admin/pricing', 'PUT', updates);
    setSaving(false); setSaved(true); setTimeout(() => setSaved(false), 2000); reload();
  }

  const liveRateMap: Record<string, number> = liveRates
    ? { gold_rate_22k: liveRates.rate22k, gold_rate_18k: liveRates.rate18k, gold_rate_14k: liveRates.rate14k }
    : {};

  return (
    <div>
      {/* Live rate banner */}
      <AdminCard className="mb-5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <p className="text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
              Live Market Rates
            </p>
            {ratesLoading ? (
              <p className="text-xs opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Fetching live rates…</p>
            ) : liveRates ? (
              <div className="flex flex-wrap gap-4">
                <span className="text-xs font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>
                  22K: ₹{liveRates.rate22k.toLocaleString('en-IN')}/g
                </span>
                <span className="text-xs font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>
                  18K: ₹{liveRates.rate18k.toLocaleString('en-IN')}/g
                </span>
                <span className="text-xs font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>
                  14K: ₹{liveRates.rate14k.toLocaleString('en-IN')}/g
                </span>
                <span className="text-[10px] opacity-50 self-center" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  {liveRates.source === 'live' ? '● Live' : liveRates.source === 'db' ? '● Cached' : '● Fallback'} · {new Date(liveRates.fetchedAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ) : (
              <p className="text-xs opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Live rates unavailable — using stored values</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <SectionTitle>Pricing & Rates</SectionTitle>
            <AdminBtn onClick={save} disabled={saving}><Check size={11} /> {saving ? 'Saving…' : saved ? 'Saved!' : 'Save All'}</AdminBtn>
          </div>
        </div>
      </AdminCard>

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DEFAULT_PRICING.map((d) => (
            <AdminCard key={d.key}>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{d.label}</label>
                {d.isGoldRate && liveRateMap[d.key] && (
                  <span className="text-[10px] px-1.5 py-0.5" style={{ background: 'var(--gold-border-15)', color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
                    Live: ₹{liveRateMap[d.key].toLocaleString('en-IN')}
                  </span>
                )}
              </div>
              <input
                type="number"
                value={values[d.key] ?? d.value}
                onChange={(e) => setValues((v) => ({ ...v, [d.key]: e.target.value }))}
                className="w-full px-3 py-2 text-sm border outline-none"
                style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
              />
              {d.isGoldRate && liveRateMap[d.key] && (
                <button
                  type="button"
                  onClick={() => setValues((v) => ({ ...v, [d.key]: String(liveRateMap[d.key]) }))}
                  className="mt-1.5 text-[10px] tracking-widest uppercase opacity-60 hover:opacity-100 transition-opacity"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}
                >
                  ↑ Use live rate
                </button>
              )}
            </AdminCard>
          ))}
        </div>
      )}
      <AdminCard className="mt-6">
        <p className="text-[11px] tracking-widest uppercase opacity-60 mb-2" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{adminContent.pricingFormulaLabel}</p>
        <p className="text-xs leading-relaxed opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
          Product Price = (Metal Weight × Gold Rate) × (1 + Making% + Wastage%) + (Diamond Carat × Diamond Rate) + (Gemstone Carat × Gemstone Rate)
          <br />Final Price = Product Price × (1 + GST%)
          <br /><span className="opacity-60">Gold rates auto-refresh every 30 minutes from live market data. Manual values above override the live feed.</span>
        </p>
      </AdminCard>
    </div>
  );
}

// ── Banners Tab ───────────────────────────────────────────────────────────────
function BannersTab() {
  const { data: banners, loading, reload } = useAdminFetch<Banner[]>('/api/admin/banners');
  const [form, setForm] = useState({ title: '', subtitle: '', ctaText: '', ctaLink: '', image: '', placement: 'hero' });
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    await adminFetch('/api/admin/banners', 'POST', form);
    setSaving(false); setShowForm(false); setForm({ title: '', subtitle: '', ctaText: '', ctaLink: '', image: '', placement: 'hero' }); reload();
  }

  async function toggle(id: number, isActive: boolean | null) {
    await adminFetch(`/api/admin/banners/${id}`, 'PATCH', { isActive: !isActive });
    reload();
  }

  async function del(id: number) {
    if (!confirm('Delete banner?')) return;
    await adminFetch(`/api/admin/banners/${id}`, 'DELETE');
    reload();
  }

  const inp = 'w-full px-3 py-2 text-xs border outline-none';
  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <SectionTitle>Banners</SectionTitle>
        <AdminBtn onClick={() => setShowForm((v) => !v)}><Plus size={12} /> New Banner</AdminBtn>
      </div>
      {showForm && (
        <AdminCard className="mb-6">
          <h3 className="text-sm mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>Create Banner</h3>
          <form onSubmit={save}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              {([
                ['title', 'Title *', 'text', true],
                ['subtitle', 'Subtitle', 'text', false],
                ['ctaText', 'CTA Text', 'text', false],
                ['ctaLink', 'CTA Link', 'text', false],
                ['image', 'Image URL', 'text', false],
              ] as [string, string, string, boolean][]).map(([k, label, type, req]) => (
                <div key={k}>
                  <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{label}</label>
                  <input required={req} type={type} className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                    value={form[k as keyof typeof form]}
                    onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))} />
                </div>
              ))}
              <div>
                <label className="block text-[10px] tracking-widest uppercase opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Placement</label>
                <select className={inp} style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} value={form.placement} onChange={(e) => setForm((f) => ({ ...f, placement: e.target.value }))}>
                  <option value="hero">Hero</option>
                  <option value="category">Category</option>
                  <option value="promotional">Promotional</option>
                </select>
              </div>
            </div>
            <div className="flex gap-2">
              <AdminBtn type="submit" disabled={saving}><Check size={11} /> {saving ? 'Saving…' : 'Create'}</AdminBtn>
              <AdminBtn onClick={() => setShowForm(false)} variant="ghost"><X size={11} /> Cancel</AdminBtn>
            </div>
          </form>
        </AdminCard>
      )}
      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(banners ?? []).map((b) => (
            <AdminCard key={b.id}>
              {b.image && <img src={b.image} alt={b.title} className="w-full h-32 object-cover mb-3" width={400} height={128} />}
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium mb-0.5" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{b.title}</p>
                  {b.subtitle && <p className="text-xs opacity-60 mb-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{b.subtitle}</p>}
                  <div className="flex gap-2 mt-1">
                    <StatusBadge status={b.placement ?? 'hero'} />
                    <StatusBadge status={b.isActive ? 'active' : 'inactive'} />
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <AdminBtn size="xs" variant="ghost" onClick={() => toggle(b.id, b.isActive)}>{b.isActive ? 'Hide' : 'Show'}</AdminBtn>
                  <AdminBtn size="xs" variant="danger" onClick={() => del(b.id)}><Trash2 size={10} /></AdminBtn>
                </div>
              </div>
            </AdminCard>
          ))}
          {!banners?.length && <p className="opacity-40 text-xs py-6" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>No banners yet</p>}
        </div>
      )}
    </div>
  );
}

// ── Categories Tab ────────────────────────────────────────────────────────────
function CategoriesTab() {
  const { data: categories, loading, reload } = useAdminFetch<Category[]>('/api/admin/categories');
  const [editing, setEditing] = useState<number | null>(null);
  const [editVals, setEditVals] = useState<Partial<Category>>({});

  async function save(id: number) {
    await adminFetch(`/api/admin/categories/${id}`, 'PATCH', editVals);
    setEditing(null); reload();
  }

  return (
    <div>
      <SectionTitle>Categories</SectionTitle>
      {loading ? <Spinner /> : (
        <AdminCard>
          <table className="w-full text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
            <TableHead cols={['Name', 'Slug', 'Order', 'Status', 'Actions']} />
            <tbody>
              {(categories ?? []).map((c) => (
                <tr key={c.id} style={{ borderBottom: '1px solid var(--gold-border-15)' }}>
                  <td className="py-2.5 px-3 font-medium">
                    {editing === c.id ? (
                      <input value={editVals.name ?? c.name} onChange={(e) => setEditVals((v) => ({ ...v, name: e.target.value }))}
                        className="px-2 py-1 text-xs border outline-none w-full"
                        style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} />
                    ) : c.name}
                  </td>
                  <td className="py-2.5 px-3 opacity-70">{c.slug}</td>
                  <td className="py-2.5 px-3 opacity-70">
                    {editing === c.id ? (
                      <input type="number" value={editVals.displayOrder ?? c.displayOrder ?? 0}
                        onChange={(e) => setEditVals((v) => ({ ...v, displayOrder: parseInt(e.target.value) }))}
                        className="px-2 py-1 text-xs border outline-none w-16"
                        style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} />
                    ) : (c.displayOrder ?? 0)}
                  </td>
                  <td className="py-2.5 px-3"><StatusBadge status={c.isActive ? 'active' : 'inactive'} /></td>
                  <td className="py-2.5 px-3">
                    {editing === c.id ? (
                      <div className="flex gap-1">
                        <AdminBtn size="xs" onClick={() => save(c.id)}><Check size={10} /></AdminBtn>
                        <AdminBtn size="xs" variant="ghost" onClick={() => setEditing(null)}><X size={10} /></AdminBtn>
                      </div>
                    ) : (
                      <AdminBtn size="xs" variant="ghost" onClick={() => { setEditing(c.id); setEditVals({}); }}><Pencil size={10} /></AdminBtn>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </AdminCard>
      )}
    </div>
  );
}

// ── Main Admin Page ───────────────────────────────────────────────────────────
export default function AdminPage() {
  const { user, isPending } = useSession();
  const [tab, setTab] = useState<AdminTab>('dashboard');

  if (isPending) return (
    <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--ivory)' }}>
      <div className="w-8 h-8 border-2 rounded-full animate-spin" style={{ borderColor: 'var(--gold)', borderTopColor: 'transparent' }} />
    </div>
  );

  if (!user) return <Navigate to="/login?redirect=/admin" replace />;
  if (!(user as { isAdmin?: boolean }).isAdmin) return (
    <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--ivory)' }}>
      <div className="text-center">
        <p className="text-2xl font-light mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{adminContent.accessDeniedTitle}</p>
        <p className="text-sm opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{adminContent.accessDeniedSub}</p>
      </div>
    </div>
  );

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={15} /> },
    { id: 'products', label: 'Products', icon: <Package size={15} /> },
    { id: 'categories', label: 'Categories', icon: <FolderOpen size={15} /> },
    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={15} /> },
    { id: 'customers', label: 'Customers', icon: <Users size={15} /> },
    { id: 'coupons', label: 'Coupons', icon: <Tag size={15} /> },
    { id: 'pricing', label: 'Pricing', icon: <Settings size={15} /> },
    { id: 'banners', label: 'Banners', icon: <Image size={15} /> },
  ];

  return (
    <>
      <Helmet>
        <title>Admin — Diamonday</title>
        <meta name="description" content="Diamonday admin dashboard — manage products, orders, customers, coupons, pricing and banners." />
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <div className="flex min-h-screen" style={{ background: 'var(--ivory)', fontFamily: 'var(--font-sans)' }}>
        {/* Sidebar */}
        <aside className="w-56 flex-shrink-0 flex flex-col" style={{ background: 'var(--plum)', borderRight: '1px solid var(--admin-sidebar-border)' }}>
          <div className="px-5 py-6 border-b" style={{ borderColor: 'var(--admin-sidebar-border)' }}>
            <p className="text-[11px] tracking-widest uppercase opacity-50 mb-1" style={{ color: 'var(--gold-light)' }}>{adminContent.brandLabel}</p>
            <p className="text-lg font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--gold-light)' }}>{adminContent.panelTitle}</p>
          </div>
          <nav aria-label="Admin navigation" className="flex-1 py-4">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className="flex items-center gap-3 w-full px-5 py-3 text-[11px] tracking-widest uppercase text-left transition-colors"
                style={{
                  color: tab === item.id ? 'var(--gold)' : 'var(--gold-light)',
                  opacity: tab === item.id ? 1 : 0.6,
                  background: tab === item.id ? 'var(--gold-border-15)' : 'transparent',
                  borderLeft: tab === item.id ? '2px solid var(--gold)' : '2px solid transparent',
                }}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
          <div className="px-5 py-4 border-t" style={{ borderColor: 'var(--admin-sidebar-border)' }}>
            <p className="text-[10px] opacity-40 mb-2 truncate" style={{ color: 'var(--gold-light)' }}>{user.email}</p>
            <button
              onClick={() => signOut().then(() => { window.location.href = '/'; })}
              className="flex items-center gap-2 text-[10px] tracking-widest uppercase opacity-50 hover:opacity-80 transition-opacity"
              style={{ color: 'var(--gold-light)' }}
            >
              <LogOut size={12} /> Sign Out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto p-8">
          <h1 className="sr-only">Diamonday Admin Dashboard</h1>
          {tab === 'dashboard' && <DashboardTab />}
          {tab === 'products' && <ProductsTab />}
          {tab === 'categories' && <CategoriesTab />}
          {tab === 'orders' && <OrdersTab />}
          {tab === 'customers' && <CustomersTab />}
          {tab === 'coupons' && <CouponsTab />}
          {tab === 'pricing' && <PricingTab />}
          {tab === 'banners' && <BannersTab />}
        </main>
      </div>
    </>
  );
}

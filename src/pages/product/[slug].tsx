import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { ChevronRight, Heart, ShoppingBag, ChevronDown, ChevronUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { useCartStore } from '@/lib/cart-store';
import { useWishlist } from '@/lib/wishlist-store';
import type { Product } from '@/lib/catalog-types';
import { formatPrice } from '@/lib/catalog-types';
import { useLivePrice } from '@/lib/use-live-price';
import ProductCard from '@/components/catalog/ProductCard';
import { product_detail } from 'virtual:content';

const PURITY_LABELS: Record<string, string> = {
  '9K': '9K (37.5% Gold)',
  '14K': '14K (58.5% Gold)',
  '18K': '18K (75% Gold)',
  '22K': '22K (91.6% Gold)',
};

function AccordionItem({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b" style={{ borderColor: 'var(--gold-border-20)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4"
      >
        <span className="text-xs tracking-widest uppercase" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
          {title}
        </span>
        {open ? <ChevronUp size={14} style={{ color: 'var(--plum)' }} /> : <ChevronDown size={14} style={{ color: 'var(--plum)' }} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="pb-4 text-sm leading-relaxed opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [selectedPurity, setSelectedPurity] = useState('');
  const [selectedColour, setSelectedColour] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const { isWishlisted, toggle: toggleWishlist } = useWishlist();
  const { addItem } = useCartStore();
  const wishlisted = product ? isWishlisted(product.slug) : false;
  const { displayPrice, originalPrice: liveOriginal, isLive, breakdown, goldRateUsed } = useLivePrice({
    metalWeight: product?.metalWeight ? Number(product.metalWeight) : null,
    goldPurity: selectedPurity || product?.goldPurity,
    diamondCarat: product?.diamondCarat ? Number(product.diamondCarat) : null,
    gemstoneCarat: product?.gemstoneCarat ? Number(product.gemstoneCarat) : null,
    basePrice: product?.basePrice ? Number(product.basePrice) : null,
  });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setActiveImage(0);
    fetch(`/api/products/${slug}`)
      .then((r) => r.json())
      .then((p: Product) => {
        setProduct(p);
        setSelectedPurity(p.goldPurity ?? '18K');
        setSelectedColour(p.goldColour ?? 'Yellow');
        setSelectedSize('');
        return fetch(`/api/products?category=${p.categorySlug}&limit=5`);
      })
      .then((r) => r.json())
      .then((data: { products: Product[] }) => {
        setRelated(data.products.filter((p) => p.slug !== slug).slice(0, 4));
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  function handleAddToCart() {
    if (!product) return;
    if ((product.availableSizes?.length ?? 0) > 0 && !selectedSize) {
      toast.error('Please select a size');
      return;
    }
    addItem({
      productSlug: product.slug,
      productName: product.name,
      image: product.images?.[0] ?? '',
      basePrice: displayPrice ?? parseFloat(product.basePrice), // live price shown for the selected purity
      goldPurity: selectedPurity,
      goldColour: selectedColour,
      size: selectedSize || undefined,
      quantity: 1,
      categorySlug: product.categorySlug,
    });
    toast.success('Added to cart');
  }

  if (loading) {
    return (
      <main style={{ background: 'var(--ivory)' }}>
        <div className="max-w-[1400px] mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="aspect-square animate-pulse" style={{ background: 'var(--pearl)' }} />
          <div className="flex flex-col gap-4 pt-4">
            {[80, 60, 40, 40, 100].map((w, i) => (
              <div key={i} className="h-4 animate-pulse rounded" style={{ background: 'var(--pearl)', width: `${w}%` }} />
            ))}
          </div>
        </div>
      </main>
    );
  }

  if (!product) {
    return (
      <main style={{ background: 'var(--ivory)' }} className="py-32 text-center">
        <p style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }} className="text-2xl mb-4">Product not found</p>
        <Link to="/shop" className="text-xs tracking-widest uppercase border-b pb-0.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)', borderColor: 'var(--gold)' }}>
          Back to Shop
        </Link>
      </main>
    );
  }

  const images = product.images ?? [];

  return (
    <>
      <Helmet>
        <title>{product.name} — Diamonday</title>
        <meta name="description" content={product.description ?? `Shop ${product.name} at Diamonday — premium lab-grown diamond jewellery.`} />
      </Helmet>

      <main style={{ background: 'var(--ivory)' }}>
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="max-w-[1400px] mx-auto px-6 py-4 flex items-center gap-2"
        >
          {[
            { label: 'Home', href: '/' },
            { label: product.categorySlug.replace(/-/g, ' '), href: `/${product.categorySlug}` },
            { label: product.name, href: '#' },
          ].map((crumb, i, arr) => (
            <span key={crumb.href} className="flex items-center gap-2">
              {i < arr.length - 1 ? (
                <Link
                  to={crumb.href}
                  className="text-[11px] tracking-widest uppercase opacity-60 hover:opacity-100 transition-opacity capitalize"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  {crumb.label}
                </Link>
              ) : (
                <span
                  className="text-[11px] tracking-widest uppercase opacity-40 capitalize"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  {crumb.label}
                </span>
              )}
              {i < arr.length - 1 && <ChevronRight size={10} style={{ color: 'var(--plum)', opacity: 0.4 }} />}
            </span>
          ))}
        </nav>

        {/* PDP grid */}
        <div className="max-w-[1400px] mx-auto px-6 pb-16 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

          {/* Image gallery */}
          <div className="flex flex-col gap-4">
            <div
              className="relative aspect-square overflow-hidden"
              style={{ background: 'var(--pearl)' }}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImage}
                  src={images[activeImage] ?? ''}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  width={700}
                  height={700}
                />
              </AnimatePresence>
              {product.badge && (
                <span
                  className="absolute top-4 left-4 px-3 py-1 text-[11px] tracking-widest uppercase"
                  style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
                >
                  {product.badge}
                </span>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className="w-20 h-20 overflow-hidden border-2 transition-colors"
                    style={{
                      borderColor: activeImage === i ? 'var(--plum)' : 'transparent',
                      background: 'var(--pearl)',
                    }}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" width={80} height={80} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="flex flex-col pt-2">
            <p
              className="text-[11px] tracking-widest uppercase opacity-60 mb-2 capitalize"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              {product.categorySlug.replace(/-/g, ' ')}
            </p>
            <h1
              className="text-3xl md:text-4xl font-light mb-3 leading-tight"
              style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
            >
              {product.name}
            </h1>

            {/* Price */}
            <div className="mb-5">
              <div className="flex items-baseline gap-3 mb-1.5">
                <span
                  className="text-2xl"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  {formatPrice(displayPrice ?? Number(product.basePrice))}
                </span>
                {(liveOriginal ?? product.originalPrice) && (
                  <span
                    className="text-base line-through opacity-50"
                    style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  >
                    {formatPrice(liveOriginal ?? Number(product.originalPrice))}
                  </span>
                )}
                {(liveOriginal ?? product.originalPrice) && displayPrice && (
                  <span
                    className="text-xs px-2 py-0.5"
                    style={{ background: 'var(--gold)', color: 'white', fontFamily: 'var(--font-sans)' }}
                  >
                    {Math.round((1 - displayPrice / (liveOriginal ?? Number(product.originalPrice))) * 100)}% off
                  </span>
                )}
                {isLive && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 tracking-widest uppercase"
                    style={{ background: 'var(--gold-border-15)', color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
                  >
                    Live Price
                  </span>
                )}
              </div>
              {isLive && breakdown && goldRateUsed && (
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                  {breakdown.goldValue > 0 && (
                    <span className="text-[11px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      Gold ₹{breakdown.goldValue.toLocaleString('en-IN')}
                    </span>
                  )}
                  {breakdown.diamondValue > 0 && (
                    <span className="text-[11px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      Diamond ₹{breakdown.diamondValue.toLocaleString('en-IN')}
                    </span>
                  )}
                  {breakdown.makingCharges > 0 && (
                    <span className="text-[11px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      Making ₹{breakdown.makingCharges.toLocaleString('en-IN')}
                    </span>
                  )}
                  {breakdown.gst > 0 && (
                    <span className="text-[11px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      GST ₹{breakdown.gst.toLocaleString('en-IN')}
                    </span>
                  )}
                  <span className="text-[11px] opacity-40" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                    @ ₹{goldRateUsed.toLocaleString('en-IN')}/g
                  </span>
                </div>
              )}
              <p className="text-[11px] opacity-40 mt-1" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                Incl. 3% GST · Free shipping above ₹5,000
              </p>
            </div>

            <p
              className="text-sm leading-relaxed opacity-70 mb-6"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              {product.description}
            </p>

            {/* Gold Purity */}
            {(product.availablePurities?.length ?? 0) > 1 && (
              <div className="mb-5">
                <p
                  className="text-[11px] tracking-widest uppercase mb-2"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  Gold Purity — <span className="opacity-60">{PURITY_LABELS[selectedPurity] ?? selectedPurity}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {(product.availablePurities ?? []).map((p) => (
                    <button
                      key={p}
                      onClick={() => setSelectedPurity(p)}
                      className="px-4 py-2 text-xs border transition-colors"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        borderColor: selectedPurity === p ? 'var(--plum)' : 'var(--gold-border-30)',
                        background: selectedPurity === p ? 'var(--plum)' : 'transparent',
                        color: selectedPurity === p ? 'var(--gold-light)' : 'var(--plum)',
                      }}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Gold Colour */}
            {(product.availableColours?.length ?? 0) > 1 && (
              <div className="mb-5">
                <p
                  className="text-[11px] tracking-widest uppercase mb-2"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  Gold Colour — <span className="opacity-60">{selectedColour} Gold</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {(product.availableColours ?? []).map((c) => {
                    const swatch: Record<string, string> = { Yellow: '#E3C584', White: '#E8E8E8', Rose: '#E8B4A0' };
                    return (
                      <button
                        key={c}
                        onClick={() => setSelectedColour(c)}
                        className="flex items-center gap-2 px-3 py-2 text-xs border transition-colors"
                        style={{
                          fontFamily: 'var(--font-sans)',
                          borderColor: selectedColour === c ? 'var(--plum)' : 'var(--gold-border-30)',
                          background: selectedColour === c ? 'var(--plum)' : 'transparent',
                          color: selectedColour === c ? 'var(--gold-light)' : 'var(--plum)',
                        }}
                      >
                        <span
                          className="w-3 h-3 rounded-full border"
                          style={{ background: swatch[c] ?? '#ccc', borderColor: 'var(--gold-border-30)' }}
                        />
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size */}
            {(product.availableSizes?.length ?? 0) > 0 && (
              <div className="mb-5">
                <p
                  className="text-[11px] tracking-widest uppercase mb-2"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  Size {selectedSize ? <span className="opacity-60">— {selectedSize}</span> : <span className="text-red-500 opacity-80"> *</span>}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(product.availableSizes ?? []).map((s) => (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
                      className="w-10 h-10 text-xs border transition-colors"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        borderColor: selectedSize === s ? 'var(--plum)' : 'var(--gold-border-30)',
                        background: selectedSize === s ? 'var(--plum)' : 'transparent',
                        color: selectedSize === s ? 'var(--gold-light)' : 'var(--plum)',
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="flex gap-3 mb-6 mt-2">
              <button
                onClick={handleAddToCart}
                className="flex-1 py-4 text-xs tracking-widest uppercase flex items-center justify-center gap-2 transition-opacity hover:opacity-80"
                style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
              >
                <ShoppingBag size={14} /> {product_detail.addToCart}
              </button>
              <button
                onClick={() => { if (product) void toggleWishlist(product.slug); }}
                className="w-14 border flex items-center justify-center transition-colors"
                style={{
                  borderColor: wishlisted ? 'var(--plum)' : 'var(--gold-border-30)',
                  background: wishlisted ? 'var(--plum)' : 'transparent',
                  color: wishlisted ? 'var(--gold-light)' : 'var(--plum)',
                }}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                aria-pressed={wishlisted}
              >
                <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>

            {/* Trust badges */}
            <div
              className="grid grid-cols-3 gap-3 py-5 border-t border-b mb-6"
              style={{ borderColor: 'var(--gold-border-20)' }}
            >
              {product_detail.trustBadges.map((b) => (
                <div key={b.id} className="flex flex-col items-center text-center gap-1">
                  <span className="text-[11px] font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{b.label}</span>
                  <span className="text-[10px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{b.sub}</span>
                </div>
              ))}
            </div>

            {/* Specs */}
            <div className="mb-4">
              {product.goldPurity && (
                <div className="flex justify-between py-2 border-b text-xs" style={{ borderColor: 'var(--gold-border-15)', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  <span className="opacity-60">Gold Purity</span>
                  <span>{product.goldPurity} ({product.goldColour} Gold)</span>
                </div>
              )}
              {product.diamondCarat && (
                <div className="flex justify-between py-2 border-b text-xs" style={{ borderColor: 'var(--gold-border-15)', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  <span className="opacity-60">Diamond</span>
                  <span>{product.diamondCarat}ct · {product.diamondQuality}</span>
                </div>
              )}
              {product.gemstoneType && (
                <div className="flex justify-between py-2 border-b text-xs" style={{ borderColor: 'var(--gold-border-15)', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  <span className="opacity-60">Gemstone</span>
                  <span>{product.gemstoneType} {product.gemstoneCarat ? `· ${product.gemstoneCarat}ct` : ''}</span>
                </div>
              )}
              {product.metalWeight && (
                <div className="flex justify-between py-2 text-xs" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  <span className="opacity-60">Metal Weight</span>
                  <span>{product.metalWeight}g (approx.)</span>
                </div>
              )}
            </div>

            {/* Accordions */}
            {product_detail.accordions.map((acc, i) => {
              const titles = product_detail.accordions.map((a) => a.title);
              const bodies = product_detail.accordions.map((a) => a.body);
              return (
                <AccordionItem key={acc.id} title={titles[i]}>
                  <p>{bodies[i]}</p>
                </AccordionItem>
              );
            })}
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section
            className="border-t py-16"
            style={{ borderColor: 'var(--gold-border-20)' }}
          >
            <div className="max-w-[1400px] mx-auto px-6">
              <h2
                className="text-2xl md:text-3xl font-light mb-8 text-center"
                style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
              >
                {product_detail.youMayAlsoLike}
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}

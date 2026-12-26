import { home } from 'virtual:content';
import { useState } from 'react';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';
import {
  ShieldCheck,
  Gem,
  Sparkles,
  BadgeIndianRupee,
  Star,
  Heart,
  ShoppingBag,
  Instagram,
  ArrowRight,
} from 'lucide-react';
import { toast } from 'sonner';

// ── Fade-in on scroll wrapper ──────────────────────────────────────────────
function FadeIn({
  children,
  delay = 0,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.65, delay, ease: 'easeOut' as const }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ── Gold rule ──────────────────────────────────────────────────────────────
function GoldRule({ className = '' }: { className?: string }) {
  return (
    <span
      className={`block h-px ${className}`}
      style={{ background: 'var(--gold)' }}
    />
  );
}

// ── Section heading ────────────────────────────────────────────────────────
function SectionHeading({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="flex flex-col items-center text-center gap-3 mb-12">
      <GoldRule className="w-10" />
      <h2
        className="text-4xl md:text-5xl font-light leading-tight"
        style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className="text-sm tracking-wide max-w-md opacity-70"
          style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

// ── Inline wishlist button (stateful, per product) ─────────────────────────
function WishlistButton() {
  const [wishlisted, setWishlisted] = useState(false);
  return (
    <button
      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      onClick={() => {
        setWishlisted(!wishlisted);
        toast(wishlisted ? 'Removed from wishlist' : 'Added to wishlist');
      }}
      className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
      style={{ background: 'var(--ivory)' }}
    >
      <Heart
        size={14}
        fill={wishlisted ? 'var(--gold)' : 'none'}
        style={{ color: wishlisted ? 'var(--gold)' : 'var(--plum)' }}
      />
    </button>
  );
}

// ── Static route mappings (not editable copy — routing values) ────────────
const categoryHrefs: Record<string, string> = {
  'Earrings': '/earrings',
  'Rings': '/rings',
  'Necklaces & Pendants': '/necklaces',
  'Bracelets': '/bracelets',
  'Bangles': '/bangles',
  'Mangalsutra': '/mangalsutra',
  'Bridal Jewellery': '/bridal',
  'Gemstone Jewellery': '/gemstone',
};

const moodHrefs: Record<string, string> = {
  'Boardroom': '/collections/boardroom',
  'Mama': '/collections/mama',
  'Us': '/collections/us',
  'After Dark': '/collections/after-dark',
  'Girl Gang': '/collections/girl-gang',
  'Flow': '/collections/flow',
  'Me Time': '/collections/me-time',
};
const whyPillars = [
  { icon: <ShieldCheck size={28} />, title: 'Real Gold', desc: 'BIS Hallmarked 9K, 14K & 18K gold. Certified purity, every time.' },
  { icon: <Gem size={28} />, title: 'Lab-Grown Diamonds', desc: 'IGI certified, conflict-free diamonds. Real diamonds, responsibly grown.' },
  { icon: <Sparkles size={28} />, title: 'Modern Indian Designs', desc: 'Contemporary silhouettes rooted in Indian heritage. Made for the modern woman.' },
  { icon: <BadgeIndianRupee size={28} />, title: 'Transparent Pricing', desc: 'Live gold rates. No hidden charges. You see exactly what you pay for.' },
  { icon: <Star size={28} />, title: 'Everyday Luxury', desc: 'Fine jewellery designed for daily wear — light, durable, and effortlessly elegant.' },
];

// ── Page ───────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    toast.success("You're on the list! Welcome to Diamonday.");
  }

  return (
    <>
      <Helmet>
        <title>Diamonday — A Diamond for Every You | Lab-Grown Diamond &amp; Gold Jewellery</title>
        <meta name="description" content="Diamonday offers lab-grown diamond jewellery, solid gold jewellery, and gemstone jewellery for modern Indian women. Real diamonds, real gold, transparent pricing." />
        <meta property="og:title" content="Diamonday — A Diamond for Every You" />
        <meta property="og:description" content="Lab-grown diamond jewellery and solid gold jewellery for modern Indian women. Affordable luxury, everyday elegance." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://diamonday.in" />
        <meta property="og:image" content="https://diamonday.in/og-image.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Diamonday — A Diamond for Every You" />
        <meta name="twitter:description" content="Lab-grown diamond jewellery and solid gold jewellery for modern Indian women." />
        <meta name="twitter:image" content="https://diamonday.in/og-image.jpg" />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': [
            { '@type': 'Organization', '@id': 'https://diamonday.in/#organization', name: 'Diamonday', url: 'https://diamonday.in', description: 'Lab-grown diamond jewellery, solid gold jewellery, and gemstone jewellery for modern Indian women.', sameAs: ['https://instagram.com/diamonday', 'https://facebook.com/diamonday'] },
            { '@type': 'WebSite', '@id': 'https://diamonday.in/#website', url: 'https://diamonday.in', name: 'Diamonday', publisher: { '@id': 'https://diamonday.in/#organization' } },
            { '@type': 'WebPage', '@id': 'https://diamonday.in/#webpage', url: 'https://diamonday.in', name: 'Diamonday — A Diamond for Every You', isPartOf: { '@id': 'https://diamonday.in/#website' }, about: { '@id': 'https://diamonday.in/#organization' }, datePublished: '2026-11-17', dateModified: '2026-11-17' },
          ],
        }).replace(/</g, '\\u003c')}</script>
      </Helmet>

      <main>
        {/* ── 1. HERO ─────────────────────────────────────────────────────── */}
        <section className="relative min-h-[90vh] flex items-center overflow-hidden" style={{ background: 'var(--ivory)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10 w-full grid grid-cols-1 lg:grid-cols-2 gap-0 min-h-[90vh]">
            {/* Text side */}
            <div className="flex flex-col justify-center py-20 lg:py-0 pr-0 lg:pr-16 z-10">
              <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' as const }}
                className="flex flex-col gap-6"
              >
                <GoldRule className="w-12" />
                <h1 className="text-5xl md:text-6xl xl:text-7xl font-light leading-[1.1]" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>
                  A diamond<br />
                  <em className="not-italic" style={{ color: 'var(--gold)' }}>for every you.</em>
                </h1>
                <p className="text-base md:text-lg leading-relaxed max-w-sm opacity-80" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  Real diamonds. Grown in a lab. Set in real gold.<br />
                  Fine jewellery for the modern Indian woman.
                </p>
                <div className="flex flex-wrap gap-4 mt-2">
                  <Link to="/shop?type=diamonds" className="px-8 py-3.5 text-xs tracking-widest uppercase transition-all duration-200 hover:opacity-90" style={{ background: 'var(--gold)', color: 'var(--ivory)', fontFamily: 'var(--font-sans)' }}>
                    Shop Diamonds
                  </Link>
                  <Link to="/shop?type=gold" className="px-8 py-3.5 text-xs tracking-widest uppercase border transition-all duration-200 hover:opacity-70" style={{ borderColor: 'var(--plum)', color: 'var(--plum)', fontFamily: 'var(--font-sans)' }}>
                    Explore Gold Jewellery
                  </Link>
                </div>
                <div className="flex flex-wrap gap-6 mt-4 pt-4" style={{ borderTop: '1px solid var(--gold-border-20)' }}>
                  {['IGI Certified', 'BIS Hallmarked', 'Free Shipping'].map((t) => (
                    <span key={t} className="text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      ✦ {t}
                    </span>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Image side — desktop */}
            <motion.div
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, ease: 'easeOut' as const, delay: 0.2 }}
              className="relative hidden lg:block"
            >
              <img src="/airo-assets/images/pages/home/hero" alt="Diamonday luxury jewellery editorial" className="absolute inset-0 w-full h-full object-cover" fetchPriority="high" loading="eager" width={700} height={900} />
              <div className="absolute inset-y-0 left-0 w-24 pointer-events-none" style={{ background: 'linear-gradient(to right, var(--ivory), transparent)' }} />
            </motion.div>
          </div>

          {/* Mobile hero image */}
          <div className="lg:hidden absolute inset-0 z-0 opacity-15">
            <img src="/airo-assets/images/pages/home/hero" alt="" aria-hidden="true" className="w-full h-full object-cover" loading="eager" width={400} height={600} />
          </div>
        </section>

        {/* ── 2. SHOP BY CATEGORY ─────────────────────────────────────────── */}
        <section className="py-24" style={{ background: 'var(--pearl)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeIn><SectionHeading title="Shop by Category" /></FadeIn>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {home.categories.map((cat, i) => (
                <FadeIn key={cat.id} delay={i * 0.07}>
                  <Link to={categoryHrefs[cat.label] ?? '/shop'} className="group block relative overflow-hidden aspect-square">
                    <img src={cat.image} alt={cat.label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" width={400} height={400} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 border-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" style={{ borderColor: 'var(--gold)' }} />
                    <div className="absolute bottom-0 left-0 right-0 p-4 pointer-events-none">
                      <h3 className="text-white text-lg font-light" style={{ fontFamily: 'var(--font-heading)' }}>{cat.label}</h3>
                      <span className="text-[10px] tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center gap-1 mt-1" style={{ color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>
                        Shop Now <ArrowRight size={10} />
                      </span>
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── 3. NEW ARRIVALS ─────────────────────────────────────────────── */}
        <section className="py-24" style={{ background: 'var(--ivory)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeIn>
              <div className="flex items-end justify-between mb-12">
                <div className="flex flex-col gap-3">
                  <GoldRule className="w-10" />
                  <h2 className="text-4xl md:text-5xl font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>New Arrivals</h2>
                </div>
                <Link to="/new-arrivals" className="hidden md:flex items-center gap-2 text-xs tracking-widest uppercase pb-1 border-b transition-colors duration-200 hover:opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)', borderColor: 'var(--gold)' }}>
                  View All <ArrowRight size={12} />
                </Link>
              </div>
            </FadeIn>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
              {(home.newArrivals as Array<typeof home.newArrivals[0] & { originalPrice?: string }>).map((product, i) => (
                <FadeIn key={product.id} delay={i * 0.06}>
                  <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.25 }} className="group relative flex flex-col">
                    <div className="relative overflow-hidden aspect-square mb-4" style={{ background: 'var(--pearl)' }}>
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" width={400} height={400} />
                      {product.badge && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] tracking-widest uppercase" style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>{product.badge}</span>
                      )}
                      <WishlistButton />
                      <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <button onClick={() => toast('Added to cart')} className="w-full py-3 text-xs tracking-widest uppercase flex items-center justify-center gap-2" style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>
                          <ShoppingBag size={13} /> Add to Cart
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 px-1">
                      <p className="text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{product.category}</p>
                      <h3 className="text-base leading-snug" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{product.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{product.price}</span>
                        {product.originalPrice ? (
                          <span className="text-xs line-through opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{product.originalPrice}</span>
                        ) : null}
                      </div>
                    </div>
                  </motion.div>
                </FadeIn>
              ))}
            </div>
            <div className="mt-10 flex justify-center md:hidden">
              <Link to="/new-arrivals" className="px-8 py-3 text-xs tracking-widest uppercase border" style={{ borderColor: 'var(--gold)', color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}>
                View All New Arrivals
              </Link>
            </div>
          </div>
        </section>

        {/* ── 4. BEST SELLERS ─────────────────────────────────────────────── */}
        <section className="py-24" style={{ background: 'var(--pearl)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeIn>
              <div className="flex items-end justify-between mb-12">
                <div className="flex flex-col gap-3">
                  <GoldRule className="w-10" />
                  <h2 className="text-4xl md:text-5xl font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>Best Sellers</h2>
                </div>
                <Link to="/best-sellers" className="hidden md:flex items-center gap-2 text-xs tracking-widest uppercase pb-1 border-b transition-colors duration-200 hover:opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)', borderColor: 'var(--gold)' }}>
                  View All <ArrowRight size={12} />
                </Link>
              </div>
            </FadeIn>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
              {home.bestSellers.map((product, i) => (
                <FadeIn key={product.id} delay={i * 0.06}>
                  <motion.div whileHover={{ y: -4 }} transition={{ duration: 0.25 }} className="group relative flex flex-col">
                    <div className="relative overflow-hidden aspect-square mb-4" style={{ background: 'var(--ivory)' }}>
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" width={400} height={400} />
                      {product.badge && (
                        <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] tracking-widest uppercase" style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>{product.badge}</span>
                      )}
                      <WishlistButton />
                      <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                        <button onClick={() => toast('Added to cart')} className="w-full py-3 text-xs tracking-widest uppercase flex items-center justify-center gap-2" style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>
                          <ShoppingBag size={13} /> Add to Cart
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 px-1">
                      <p className="text-[10px] tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{product.category}</p>
                      <h3 className="text-base leading-snug" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{product.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{product.price}</span>
                        {product.originalPrice && (
                          <span className="text-xs line-through opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{product.originalPrice}</span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── 5. SEVEN MOODS ──────────────────────────────────────────────── */}
        <section className="py-24 overflow-hidden" style={{ background: 'var(--ivory)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeIn>
              <div className="text-center mb-14">
                <GoldRule className="w-10 mx-auto mb-4" />
                <h2 className="text-4xl md:text-6xl font-light leading-tight" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>
                  Seven Moods. <em className="not-italic" style={{ color: 'var(--gold)' }}>One You.</em>
                </h2>
                <p className="mt-4 text-sm opacity-60 max-w-md mx-auto" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                  Jewellery that moves with you — from the boardroom to the dance floor.
                </p>
              </div>
            </FadeIn>
            <div className="flex gap-4 overflow-x-auto pb-4 md:pb-0 md:grid md:grid-cols-4 lg:grid-cols-7 md:gap-5 snap-x snap-mandatory md:snap-none">
              {home.moods.map((mood, i) => (
                <FadeIn key={mood.id} delay={i * 0.07} className="shrink-0 w-44 md:w-auto snap-start">
                  <Link to={moodHrefs[mood.label] ?? '/collections'} className="group block relative overflow-hidden" style={{ aspectRatio: '3/4' }}>
                    <img src={mood.image} alt={mood.label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" width={200} height={267} />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 pointer-events-none" style={{ background: 'var(--gold)' }} />
                    <div className="absolute bottom-0 left-0 right-0 p-3 pointer-events-none">
                      <h3 className="text-white text-xl font-light" style={{ fontFamily: 'var(--font-heading)' }}>{mood.label}</h3>
                      <p className="text-[10px] mt-0.5 opacity-80" style={{ color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>{mood.tagline}</p>
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── 6. EVERYDAY DIAMONDS EDITORIAL ─────────────────────────────── */}
        <section className="relative py-28 overflow-hidden" style={{ background: 'var(--plum)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <FadeIn className="flex flex-col gap-6">
              <GoldRule className="w-10" />
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-light leading-tight" style={{ fontFamily: 'var(--font-heading)', color: 'var(--ivory)' }}>
                Diamonds for<br />
                <em className="not-italic" style={{ color: 'var(--gold-light)' }}>Every Day</em>
              </h2>
              <p className="text-base leading-relaxed max-w-md opacity-80" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ivory)' }}>
                Lab-grown diamonds, certified and conflict-free. Set in real 14K and 18K gold.
                Priced for the real world — because you deserve diamonds every day, not just on special occasions.
              </p>
              <div className="flex flex-col gap-3 mt-2">
                {['IGI Certified Lab-Grown Diamonds', 'Set in BIS Hallmarked Gold', 'Transparent, Live Pricing'].map((f) => (
                  <div key={f} className="flex items-center gap-3">
                    <span style={{ color: 'var(--gold)' }}>✦</span>
                    <span className="text-sm opacity-80" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ivory)' }}>{f}</span>
                  </div>
                ))}
              </div>
              <Link to="/shop?type=diamonds" className="mt-4 inline-flex items-center gap-2 px-8 py-3.5 text-xs tracking-widest uppercase transition-all duration-200 hover:opacity-90 self-start" style={{ background: 'var(--gold)', color: 'var(--ivory)', fontFamily: 'var(--font-sans)' }}>
                Discover Lab-Grown Diamonds <ArrowRight size={12} />
              </Link>
            </FadeIn>
            <FadeIn delay={0.2}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src="/airo-assets/images/pages/home/editorial-diamonds" alt="Lab-grown diamond jewellery" className="w-full h-full object-cover" loading="lazy" width={700} height={525} />
                <div className="absolute inset-4 border pointer-events-none" style={{ borderColor: 'var(--gold-border-30)' }} />
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ── 7. WHY DIAMONDAY ────────────────────────────────────────────── */}
        <section className="py-24" style={{ background: 'var(--ivory)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeIn>
              <SectionHeading title="Why Diamonday" subtitle="Everything we do is for the modern Indian woman who deserves the best." />
            </FadeIn>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
              {whyPillars.map((pillar, i) => (
                <FadeIn key={pillar.title} delay={i * 0.1}>
                  <div className="flex flex-col items-center text-center gap-4 p-6">
                    <div className="w-14 h-14 flex items-center justify-center rounded-full" style={{ background: 'var(--pearl)', color: 'var(--gold)' }}>
                      {pillar.icon}
                    </div>
                    <h3 className="text-xl font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{pillar.title}</h3>
                    <p className="text-sm leading-relaxed opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{pillar.desc}</p>
                  </div>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── 8. INSTAGRAM GALLERY ────────────────────────────────────────── */}
        <section className="py-24" style={{ background: 'var(--pearl)' }}>
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <FadeIn>
              <div className="text-center mb-12">
                <GoldRule className="w-10 mx-auto mb-4" />
                <h2 className="text-3xl md:text-4xl font-light" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>@diamonday</h2>
                <p className="mt-2 text-xs tracking-widest uppercase opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Follow us on Instagram</p>
              </div>
            </FadeIn>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
              {home.galleryImages.map((item, i) => (
                <FadeIn key={item.id} delay={i * 0.07}>
                  <a href="https://instagram.com/diamonday" target="_blank" rel="noopener noreferrer" className="group relative block aspect-square overflow-hidden" aria-label="View on Instagram">
                    <img src={item.src} alt={`Diamonday jewellery ${i + 1}`} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" width={400} height={400} />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-300 pointer-events-none flex items-center justify-center">
                      <Instagram size={28} className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>
                  </a>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* ── 9. NEWSLETTER ───────────────────────────────────────────────── */}
        <section className="py-24" style={{ background: 'var(--pearl)' }}>
          <div className="max-w-[600px] mx-auto px-6 md:px-10 text-center">
            <FadeIn>
              <GoldRule className="w-10 mx-auto mb-5" />
              <h2 className="text-3xl md:text-4xl font-light mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>Stay in the Loop</h2>
              <p className="text-sm leading-relaxed opacity-70 mb-8" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                New arrivals, exclusive offers, and jewellery stories — straight to your inbox.
              </p>
              {subscribed ? (
                <p className="text-sm font-medium" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>✦ Thank you for subscribing!</p>
              ) : (
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    required
                    className="flex-1 px-5 py-3.5 text-sm outline-none border"
                    style={{ background: 'var(--ivory)', borderColor: 'var(--gold-border-30)', color: 'var(--plum)', fontFamily: 'var(--font-sans)' }}
                  />
                  <button type="submit" className="px-8 py-3.5 text-xs tracking-widest uppercase transition-opacity hover:opacity-90 whitespace-nowrap" style={{ background: 'var(--gold)', color: 'var(--ivory)', fontFamily: 'var(--font-sans)' }}>
                    Subscribe
                  </button>
                </form>
              )}
              <p className="mt-4 text-[10px] opacity-50" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>No spam, ever. Unsubscribe anytime.</p>
            </FadeIn>
          </div>
        </section>
      </main>
    </>
  );
}

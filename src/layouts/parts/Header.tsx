import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, Heart, User, ShoppingBag, Menu, X, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCartStore } from '@/lib/cart-store';
import MiniCart from '@/components/cart/MiniCart';
import { useSession } from '@/lib/auth/auth-client';

const navLinks = [
  {
    label: 'Shop',
    href: '/shop',
    children: [
      { label: 'Shop All', href: '/shop' },
      { label: 'Earrings', href: '/earrings' },
      { label: 'Rings', href: '/rings' },
      { label: 'Necklaces & Pendants', href: '/necklaces' },
      { label: 'Bracelets', href: '/bracelets' },
      { label: 'Bangles', href: '/bangles' },
      { label: 'Anklets', href: '/anklets' },
      { label: 'Toe Rings', href: '/toe-rings' },
      { label: 'Kamarbandh', href: '/kamarbandh' },
      { label: 'Armlets', href: '/armlets' },
      { label: 'Body Chains', href: '/body-chains' },
      { label: 'Mangalsutra', href: '/mangalsutra' },
      { label: 'Nose Pins', href: '/nose-pins' },
      { label: 'Jewellery Sets', href: '/sets' },
    ],
  },
  {
    label: 'Collections',
    href: '/collections',
    children: [
      { label: 'Seven Moods', href: '/seven-moods' },
      { label: 'Bridal Jewellery', href: '/bridal' },
      { label: 'Gemstone Jewellery', href: '/gemstone' },
      { label: 'Personalized', href: '/personalized' },
    ],
  },
  { label: 'New Arrivals', href: '/new-arrivals' },
  { label: 'Best Sellers', href: '/best-sellers' },
  { label: 'About', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { count, toggleCart } = useCartStore();
  const cartCount = count();
  const { user } = useSession();
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q) {
      setSearchOpen(false);
      setSearchQuery('');
      navigate(`/shop?search=${encodeURIComponent(q)}`);
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      {/* Announcement bar */}
      <div
        className="w-full py-2 text-center text-xs tracking-widest uppercase"
        style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
      >
        Free shipping on orders above ₹5,000 &nbsp;·&nbsp; BIS Hallmarked Gold &nbsp;·&nbsp; IGI Certified Diamonds
      </div>

      {/* Main header */}
      <header
        className="sticky top-0 z-50 w-full transition-shadow duration-300"
        style={{
          background: 'var(--midnight)',
          borderBottom: scrolled
            ? `1px solid var(--gold-border-30)`
            : `1px solid var(--gold-border-20)`,
          boxShadow: scrolled ? `0 2px 20px var(--plum-shadow)` : 'none',
        }}
      >
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 flex items-center justify-between h-16 md:h-20">

          {/* Logo */}
          <Link to="/" className="shrink-0 flex items-center">
            <img
              src="/airo-assets/images/logo/horizontal"
              alt="Diamonday"
              className="h-auto max-h-14 md:max-h-[72px] w-auto max-w-[240px] object-contain self-center"
              width={300}
              height={72}
            />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden lg:flex items-center gap-8" aria-label="Main navigation">
            {navLinks.map((link) => (
              <div
                key={link.label}
                className="relative"
                onMouseEnter={() => link.children && setActiveDropdown(link.label)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <Link
                  to={link.href}
                  className="flex items-center gap-1 text-xs tracking-widest uppercase transition-colors duration-200 pb-1 nav-link"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  {link.label}
                  {link.children && <ChevronDown size={12} />}
                </Link>

                {/* Dropdown */}
                <AnimatePresence>
                  {link.children && activeDropdown === link.label && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full left-0 mt-2 min-w-[200px] rounded-sm shadow-lg py-2 z-50"
                      style={{
                        background: 'var(--ivory)',
                        border: `1px solid var(--gold-border-30)`,
                      }}
                    >
                      {link.children.map((child) => (
                        <Link
                          key={child.label}
                          to={child.href}
                          className="block px-5 py-2 text-xs tracking-wider uppercase transition-colors duration-150 dropdown-item"
                          style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </nav>

          {/* Right icons */}
          <div className="flex items-center gap-3 md:gap-4">
            <button
              aria-label="Search"
              onClick={() => setSearchOpen(true)}
              className="hidden md:flex p-2 transition-opacity duration-200 hover:opacity-60"
              style={{ color: 'var(--gold)' }}
            >
              <Search size={18} />
            </button>
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="hidden md:flex p-2 transition-opacity duration-200 hover:opacity-60"
              style={{ color: 'var(--gold)' }}
            >
              <Heart size={18} />
            </Link>
            <Link
              to={user ? '/account' : '/login'}
              aria-label={user ? 'My Account' : 'Sign In'}
              className="hidden md:flex items-center gap-1.5 p-2 transition-opacity duration-200 hover:opacity-60"
              style={{ color: 'var(--gold)' }}
            >
              <User size={18} />
              {user && (
                <span className="text-[11px] tracking-wide max-w-[80px] truncate" style={{ fontFamily: 'var(--font-sans)' }}>
                  {user.name?.split(' ')[0] ?? 'Account'}
                </span>
              )}
            </Link>
            <button
              onClick={toggleCart}
              aria-label={`Cart (${cartCount} items)`}
              className="relative p-2 transition-opacity duration-200 hover:opacity-60"
              style={{ color: 'var(--gold)' }}
            >
              <ShoppingBag size={18} />
              {cartCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[11px] flex items-center justify-center font-medium"
                  style={{ background: 'var(--gold)', color: 'white', fontFamily: 'var(--font-sans)' }}
                >
                  {cartCount}
                </span>
              )}
            </button>

            {/* Mobile hamburger */}
            <button
              className="lg:hidden p-2"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
              style={{ color: 'var(--gold)' }}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </header>

      <MiniCart />

      {/* Search Overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] flex flex-col items-center justify-start pt-24 px-4"
            style={{ background: 'var(--plum-overlay)', backdropFilter: 'blur(4px)' }}
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -20, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearch} className="relative">
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for rings, necklaces, earrings…"
                  className="w-full px-6 py-4 pr-16 text-lg rounded-full outline-none"
                  style={{
                    background: 'var(--ivory)',
                    color: 'var(--plum)',
                    fontFamily: 'var(--font-sans)',
                    border: '2px solid var(--gold-border-30)',
                    boxShadow: '0 8px 40px var(--plum-shadow-deep)',
                  }}
                />
                <button
                  type="submit"
                  aria-label="Submit search"
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full transition-opacity hover:opacity-70"
                  style={{ color: 'var(--plum)' }}
                >
                  <Search size={22} />
                </button>
              </form>
              <p className="text-center mt-4 text-sm" style={{ color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}>
                Press Enter to search · Esc or click outside to close
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed top-0 right-0 h-full w-80 z-50 flex flex-col overflow-y-auto"
              style={{ background: 'var(--midnight)' }}
            >
              <div
                className="flex items-center justify-between p-5 border-b"
                style={{ borderColor: 'var(--gold-border-30)' }}
              >
                <img
                  src="/airo-assets/images/logo/horizontal"
                  alt="Diamonday"
                  className="h-8 w-auto object-contain self-center"
                />
                <button onClick={() => setMobileOpen(false)} aria-label="Close menu" style={{ color: 'var(--gold)' }}>
                  <X size={22} />
                </button>
              </div>
              <nav className="flex-1 p-6 flex flex-col gap-1" aria-label="Mobile navigation">
                {navLinks.map((link) => (
                  <div key={link.label}>
                    <Link
                      to={link.href}
                      className="block py-3 text-sm tracking-widest uppercase border-b"
                      style={{
                        fontFamily: 'var(--font-sans)',
                        color: 'var(--plum)',
                        borderColor: 'var(--gold-border-15)',
                      }}
                      onClick={() => setMobileOpen(false)}
                    >
                      {link.label}
                    </Link>
                    {link.children && (
                      <div className="pl-4 mt-1 mb-2 flex flex-col gap-1">
                        {link.children.map((child) => (
                          <Link
                            key={child.label}
                            to={child.href}
                            className="block py-1.5 text-xs tracking-wider"
                            style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold-deep)' }}
                            onClick={() => setMobileOpen(false)}
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>
              <div
                className="p-6 flex gap-4 border-t"
                style={{ borderColor: 'var(--gold-border-30)' }}
              >
                <Link
                  to="/wishlist"
                  className="flex items-center gap-2 text-xs tracking-wider uppercase"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  onClick={() => setMobileOpen(false)}
                >
                  <Heart size={16} /> Wishlist
                </Link>
                <Link
                  to="/account"
                  className="flex items-center gap-2 text-xs tracking-wider uppercase"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                  onClick={() => setMobileOpen(false)}
                >
                  <User size={16} /> Account
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

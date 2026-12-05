import { Link } from 'react-router';
import { Instagram, Facebook, Youtube } from 'lucide-react';

function PinterestIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.373 0 0 5.373 0 12c0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 0 1 .083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.632-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0z" />
    </svg>
  );
}

const shopLinks = [
  { label: 'Earrings', href: '/earrings' },
  { label: 'Rings', href: '/rings' },
  { label: 'Necklaces & Pendants', href: '/necklaces' },
  { label: 'Bracelets', href: '/bracelets' },
  { label: 'Bangles', href: '/bangles' },
  { label: 'Anklets', href: '/anklets' },
  { label: 'Mangalsutra', href: '/mangalsutra' },
  { label: 'Bridal Jewellery', href: '/bridal' },
  { label: 'Gemstone Jewellery', href: '/gemstone' },
  { label: 'New Arrivals', href: '/new-arrivals' },
];

const helpLinks = [
  { label: 'FAQ', href: '/faq' },
  { label: 'Shipping Policy', href: '/shipping' },
  { label: 'Returns & Exchanges', href: '/returns' },
  { label: 'Jewellery Care', href: '/jewellery-care' },
  { label: 'Contact Us', href: '/contact' },
  { label: 'Track Your Order', href: '/track-order' },
  { label: 'Size Guide', href: '/size-guide' },
];

const companyLinks = [
  { label: 'About Diamonday', href: '/about' },
  { label: 'Our Story', href: '/about#story' },
  { label: 'Lab-Grown Diamonds', href: '/about#diamonds' },
  { label: 'Blog', href: '/blog' },
  { label: 'Press', href: '/press' },
  { label: 'Careers', href: '/careers' },
];

export default function Footer() {
  return (
    <footer style={{ background: 'var(--plum)', color: 'var(--ivory)', fontFamily: 'var(--font-sans)' }}>
      {/* Main footer grid */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">

          {/* Column 1: Brand */}
          <div className="flex flex-col gap-5">
            <Link to="/">
              <img
                src="/airo-assets/images/logo/horizontal/light"
                alt="Diamonday"
                className="h-auto max-h-10 w-auto max-w-[160px] object-contain self-center"
                width={160}
                height={40}
              />
            </Link>
            <p className="text-sm leading-relaxed opacity-70 max-w-[220px]">
              Real diamonds. Grown in a lab. Set in real gold. A diamond for every you.
            </p>
            {/* Social icons */}
            <div className="flex items-center gap-4 mt-2">
              <a
                href="https://instagram.com/diamonday"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Diamonday on Instagram"
                className="transition-opacity hover:opacity-70"
                style={{ color: 'var(--gold-light)' }}
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://pinterest.com/diamonday"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Diamonday on Pinterest"
                className="transition-opacity hover:opacity-70"
                style={{ color: 'var(--gold-light)' }}
              >
                <PinterestIcon size={18} />
              </a>
              <a
                href="https://facebook.com/diamonday"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Diamonday on Facebook"
                className="transition-opacity hover:opacity-70"
                style={{ color: 'var(--gold-light)' }}
              >
                <Facebook size={18} />
              </a>
              <a
                href="https://youtube.com/@diamonday"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Diamonday on YouTube"
                className="transition-opacity hover:opacity-70"
                style={{ color: 'var(--gold-light)' }}
              >
                <Youtube size={18} />
              </a>
              {/* X / Twitter */}
              <a
                href="https://x.com/diamonday"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Diamonday on X"
                className="transition-opacity hover:opacity-70"
                style={{ color: 'var(--gold-light)' }}
              >
                <svg width={18} height={18} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div>
            <h3
              className="text-xs tracking-widest uppercase mb-5 pb-3 border-b"
              style={{ color: 'var(--gold)', borderColor: 'var(--gold-border-30)', fontFamily: 'var(--font-sans)' }}
            >
              Shop
            </h3>
            <ul className="flex flex-col gap-2.5">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm opacity-70 hover:opacity-100 transition-opacity"
                    style={{ color: 'var(--ivory)' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Help */}
          <div>
            <h3
              className="text-xs tracking-widest uppercase mb-5 pb-3 border-b"
              style={{ color: 'var(--gold)', borderColor: 'var(--gold-border-30)', fontFamily: 'var(--font-sans)' }}
            >
              Help
            </h3>
            <ul className="flex flex-col gap-2.5">
              {helpLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm opacity-70 hover:opacity-100 transition-opacity"
                    style={{ color: 'var(--ivory)' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Company */}
          <div>
            <h3
              className="text-xs tracking-widest uppercase mb-5 pb-3 border-b"
              style={{ color: 'var(--gold)', borderColor: 'var(--gold-border-30)', fontFamily: 'var(--font-sans)' }}
            >
              Company
            </h3>
            <ul className="flex flex-col gap-2.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-sm opacity-70 hover:opacity-100 transition-opacity"
                    style={{ color: 'var(--ivory)' }}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Trust badges */}
            <div className="mt-8 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs opacity-60">
                <span style={{ color: 'var(--gold-light)' }}>✦</span>
                <span>BIS Hallmarked Gold</span>
              </div>
              <div className="flex items-center gap-2 text-xs opacity-60">
                <span style={{ color: 'var(--gold-light)' }}>✦</span>
                <span>IGI Certified Diamonds</span>
              </div>
              <div className="flex items-center gap-2 text-xs opacity-60">
                <span style={{ color: 'var(--gold-light)' }}>✦</span>
                <span>Secure Payments</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gold rule */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="h-px w-full" style={{ background: 'var(--gold-border-25)' }} />
      </div>

      {/* Bottom bar */}
      <div className="max-w-[1400px] mx-auto px-6 md:px-10 py-5 flex flex-col md:flex-row items-center justify-between gap-3">
        <p className="text-xs opacity-50">
          © 2026 Diamonday. All rights reserved.
        </p>
        <div className="flex items-center gap-5">
          <Link to="/privacy" className="text-xs opacity-50 hover:opacity-80 transition-opacity" style={{ color: 'var(--ivory)' }}>
            Privacy Policy
          </Link>
          <Link to="/terms" className="text-xs opacity-50 hover:opacity-80 transition-opacity" style={{ color: 'var(--ivory)' }}>
            Terms of Service
          </Link>
          <Link to="/sitemap" className="text-xs opacity-50 hover:opacity-80 transition-opacity" style={{ color: 'var(--ivory)' }}>
            Sitemap
          </Link>
        </div>
      </div>
    </footer>
  );
}

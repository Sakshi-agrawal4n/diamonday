import type { MouseEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { ShoppingBag, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'motion/react';
import type { Product } from '@/lib/catalog-types';
import { formatPrice } from '@/lib/catalog-types';
import { useLivePrice } from '@/lib/use-live-price';
import { useCartStore } from '@/lib/cart-store';
import { useWishlist } from '@/lib/wishlist-store';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const image = product.images?.[0] ?? '';
  const { displayPrice, originalPrice: liveOriginal, isLive } = useLivePrice({
    metalWeight: product.metalWeight ? Number(product.metalWeight) : null,
    goldPurity: product.goldPurity,
    diamondCarat: product.diamondCarat ? Number(product.diamondCarat) : null,
    gemstoneCarat: product.gemstoneCarat ? Number(product.gemstoneCarat) : null,
    basePrice: product.basePrice ? Number(product.basePrice) : null,
  });
  const shownPrice = displayPrice ?? Number(product.basePrice);
  const shownOriginal = liveOriginal ?? (product.originalPrice ? Number(product.originalPrice) : null);
  const navigate = useNavigate();
  const addItem = useCartStore((s) => s.addItem);
  const { isWishlisted, toggle } = useWishlist();
  const wishlisted = isWishlisted(product.slug);
  const needsSize = (product.availableSizes?.length ?? 0) > 0;

  function handleAddToCart(e: MouseEvent) {
    e.preventDefault();
    if (needsSize) {
      // Rings, bangles etc. need a size, which is picked on the product page
      toast('Choose your size to add this to your cart');
      navigate(`/product/${product.slug}`);
      return;
    }
    // Same item shape and defaults as the product page's Add to Cart
    addItem({
      productSlug: product.slug,
      productName: product.name,
      image,
      basePrice: shownPrice, // the live price shown on this card
      goldPurity: product.goldPurity ?? '18K',
      goldColour: product.goldColour ?? 'Yellow',
      quantity: 1,
      categorySlug: product.categorySlug,
    });
    toast.success('Added to cart');
  }

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25 }}
      className="group relative flex flex-col"
    >
      <Link to={`/product/${product.slug}`} className="block">
        <div
          className="relative overflow-hidden aspect-square mb-4"
          style={{ background: 'var(--pearl)' }}
        >
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            width={400}
            height={400}
          />
          {product.badge && (
            <span
              className="absolute top-3 left-3 px-2.5 py-1 text-[11px] tracking-widest uppercase"
              style={{
                background: 'var(--plum)',
                color: 'var(--gold-light)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {product.badge}
            </span>
          )}
          {/* Wishlist */}
          <button
            onClick={(e) => {
              e.preventDefault();
              void toggle(product.slug);
            }}
            className={`absolute top-3 right-3 w-8 h-8 flex items-center justify-center transition-opacity duration-200 bg-white/90 ${wishlisted ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'}`}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-pressed={wishlisted}
          >
            <Heart size={14} fill={wishlisted ? 'currentColor' : 'none'} style={{ color: 'var(--plum)' }} />
          </button>
          {/* Add to cart overlay */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={handleAddToCart}
              className="w-full py-3 text-xs tracking-widest uppercase flex items-center justify-center gap-2"
              style={{
                background: 'var(--plum)',
                color: 'var(--gold-light)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              <ShoppingBag size={13} /> {needsSize ? 'Select Size' : 'Add to Cart'}
            </button>
          </div>
        </div>
      </Link>
      <div className="flex flex-col gap-1 px-1">
        <p
          className="text-[11px] tracking-widest uppercase opacity-60"
          style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        >
          {product.categorySlug.replace(/-/g, ' ')}
        </p>
        <Link to={`/product/${product.slug}`}>
          <h3
            className="text-base leading-snug hover:opacity-70 transition-opacity"
            style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
          >
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2 mt-1">
          <span
            className="text-sm font-medium"
            style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
          >
            {formatPrice(shownPrice)}
          </span>
          {shownOriginal && (
            <span
              className="text-xs line-through opacity-50"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              {formatPrice(shownOriginal)}
            </span>
          )}
          {isLive && (
            <span
              className="text-[9px] px-1 py-0.5 tracking-widest uppercase"
              style={{ background: 'var(--gold-border-15)', color: 'var(--gold)', fontFamily: 'var(--font-sans)' }}
            >
              Live
            </span>
          )}
        </div>
        {product.goldPurity && (
          <p
            className="text-[11px] opacity-50 mt-0.5"
            style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
          >
            {product.goldPurity} {product.goldColour} Gold
            {product.diamondCarat ? ` · ${product.diamondCarat}ct Diamond` : ''}
          </p>
        )}
      </div>
    </motion.div>
  );
}

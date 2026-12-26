import { useEffect } from 'react';
import { create } from 'zustand';
import { useLocation, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { useSession } from '@/lib/auth/auth-client';

/**
 * Shared wishlist state, backed by /api/account/wishlist (GET lists products,
 * POST toggles a slug). Loaded once per signed-in user and shared by every
 * heart button, so the same product shows the same state everywhere.
 */
interface WishlistState {
  slugs: Set<string>;
  loadedFor: string | null;
  load: (userId: string) => Promise<void>;
  reset: () => void;
  setSlug: (slug: string, on: boolean) => void;
}

const useWishlistStore = create<WishlistState>()((set, get) => ({
  slugs: new Set(),
  loadedFor: null,

  load: async (userId) => {
    if (get().loadedFor === userId) return;
    set({ loadedFor: userId });
    try {
      const res = await fetch('/api/account/wishlist', { credentials: 'include' });
      if (!res.ok) throw new Error(String(res.status));
      const products: Array<{ slug: string }> = await res.json();
      if (get().loadedFor === userId) set({ slugs: new Set(products.map((p) => p.slug)) });
    } catch {
      // Allow a retry on the next mount
      if (get().loadedFor === userId) set({ loadedFor: null });
    }
  },

  reset: () => set({ slugs: new Set(), loadedFor: null }),

  setSlug: (slug, on) =>
    set((s) => {
      const next = new Set(s.slugs);
      if (on) next.add(slug);
      else next.delete(slug);
      return { slugs: next };
    }),
}));

export function useWishlist() {
  const { user, isPending } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const slugs = useWishlistStore((s) => s.slugs);
  const load = useWishlistStore((s) => s.load);
  const reset = useWishlistStore((s) => s.reset);
  const setSlug = useWishlistStore((s) => s.setSlug);
  const userId = user?.id ?? null;

  useEffect(() => {
    if (userId) void load(userId);
    else if (!isPending) reset();
  }, [userId, isPending, load, reset]);

  async function toggle(slug: string) {
    if (!userId) {
      const from = encodeURIComponent(location.pathname + location.search);
      toast('Log in to save pieces to your wishlist', {
        action: { label: 'Log in', onClick: () => navigate(`/login?from=${from}`) },
      });
      return;
    }

    const wasOn = slugs.has(slug);
    setSlug(slug, !wasOn); // optimistic
    try {
      const res = await fetch('/api/account/wishlist', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug: slug }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { wishlisted } = (await res.json()) as { wishlisted: boolean };
      setSlug(slug, wishlisted);
      toast.success(wishlisted ? 'Added to wishlist' : 'Removed from wishlist');
    } catch {
      setSlug(slug, wasOn);
      toast.error('Could not update your wishlist. Please try again.');
    }
  }

  return { isWishlisted: (slug: string) => slugs.has(slug), toggle };
}

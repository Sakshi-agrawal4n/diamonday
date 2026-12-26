import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { formatPrice } from './catalog-types';

export interface CartItem {
  id: string;
  productSlug: string;
  productName: string;
  image: string;
  /** GST-inclusive unit price in rupees, as shown on the site. Display only: checkout re-prices server-side. */
  basePrice: number;
  goldPurity: string;
  goldColour: string;
  size?: string;
  quantity: number;
  categorySlug: string;
}

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  /** Update unit prices from a server quote (lines keyed like cart items). */
  syncPrices: (lines: Array<Pick<CartItem, 'productSlug' | 'goldPurity' | 'goldColour' | 'size' | 'basePrice'>>) => void;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  total: () => number;
  count: () => number;
  formattedTotal: () => string;
}

function makeId(item: Pick<CartItem, 'productSlug' | 'goldPurity' | 'goldColour' | 'size'>): string {
  return `${item.productSlug}__${item.goldPurity}__${item.goldColour}__${item.size ?? 'ns'}`;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,

      addItem: (item) => {
        const id = makeId(item);
        set((state) => {
          const existing = state.items.find((i) => i.id === id);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.id === id ? { ...i, quantity: i.quantity + item.quantity } : i
              ),
              isOpen: true,
            };
          }
          return { items: [...state.items, { ...item, id }], isOpen: true };
        });
      },

      removeItem: (id) =>
        set((state) => ({ items: state.items.filter((i) => i.id !== id) })),

      updateQty: (id, qty) => {
        if (qty < 1) {
          get().removeItem(id);
          return;
        }
        set((state) => ({
          items: state.items.map((i) => (i.id === id ? { ...i, quantity: qty } : i)),
        }));
      },

      clearCart: () => set({ items: [] }),

      syncPrices: (lines) => {
        const priceById = new Map(lines.map((l) => [makeId(l), l.basePrice]));
        const changed = get().items.some((i) => priceById.has(i.id) && priceById.get(i.id) !== i.basePrice);
        if (!changed) return;
        set((state) => ({
          items: state.items.map((i) => (priceById.has(i.id) ? { ...i, basePrice: priceById.get(i.id)! } : i)),
        }));
      },
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      total: () =>
        get().items.reduce((sum, i) => sum + i.basePrice * i.quantity, 0),

      count: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      formattedTotal: () => formatPrice(get().total()),
    }),
    // Persist only the items: saving isOpen re-opened the drawer on every page load
    {
      name: 'diamonday-cart',
      partialize: (s) => ({ items: s.items }),
      // Ignore any isOpen saved by older versions of this store
      merge: (persisted, current) => ({
        ...current,
        items: (persisted as Partial<CartState> | undefined)?.items ?? current.items,
      }),
    }
  )
);

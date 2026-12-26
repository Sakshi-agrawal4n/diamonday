import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { formatPrice } from './catalog-types';

export interface CartItem {
  id: string;
  productSlug: string;
  productName: string;
  image: string;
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
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  total: () => number;
  count: () => number;
  formattedTotal: () => string;
}

function makeId(item: Omit<CartItem, 'id'>): string {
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
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
      toggleCart: () => set((s) => ({ isOpen: !s.isOpen })),

      total: () =>
        get().items.reduce((sum, i) => sum + i.basePrice * i.quantity, 0),

      count: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),

      formattedTotal: () => formatPrice(get().total()),
    }),
    { name: 'diamonday-cart' }
  )
);

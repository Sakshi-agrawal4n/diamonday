export interface Product {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  categorySlug: string;
  basePrice: string;
  originalPrice: string | null;
  goldPurity: string | null;
  goldColour: string | null;
  diamondCarat: string | null;
  diamondQuality: string | null;
  gemstoneType: string | null;
  gemstoneCarat: string | null;
  metalWeight: string | null;
  availablePurities: string[] | null;
  availableColours: string[] | null;
  availableSizes: string[] | null;
  images: string[];
  badge: string | null;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  isActive: boolean;
  inStock: boolean;
  popularity: number;
  createdAt: string;
  updatedAt: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image: string | null;
  displayOrder: number;
  isActive: boolean;
}

export interface CatalogFilters {
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  goldPurity?: string;
  goldColour?: string;
  gemstone?: string;
  search?: string;
  sort?: string;
  page?: number;
}

export function formatPrice(price: string | number): string {
  const num = typeof price === 'string' ? parseFloat(price) : price;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function buildProductsUrl(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.category) params.set('category', filters.category);
  if (filters.minPrice) params.set('minPrice', filters.minPrice);
  if (filters.maxPrice) params.set('maxPrice', filters.maxPrice);
  if (filters.goldPurity) params.set('goldPurity', filters.goldPurity);
  if (filters.goldColour) params.set('goldColour', filters.goldColour);
  if (filters.gemstone) params.set('gemstone', filters.gemstone);
  if (filters.search) params.set('search', filters.search);
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.page && filters.page > 1) params.set('page', String(filters.page));
  params.set('limit', '24');
  return `/api/products?${params.toString()}`;
}

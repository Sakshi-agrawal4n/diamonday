import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ProductCard from './ProductCard';
import CatalogFilters from './CatalogFilters';
import type { Product, ProductsResponse, CatalogFilters as Filters } from '@/lib/catalog-types';
import { buildProductsUrl } from '@/lib/catalog-types';

interface CatalogPageProps {
  title: string;
  subtitle?: string;
  categorySlug?: string;
}

const SORT_OPTIONS = [
  { value: 'popularity', label: 'Most Popular' },
  { value: 'newest', label: 'Newest First' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
];

export default function CatalogPage({ title, subtitle, categorySlug }: CatalogPageProps) {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const initialSearch = searchParams.get('search') ?? undefined;

  const [filters, setFilters] = useState<Filters>({
    category: categorySlug,
    sort: 'popularity',
    page: 1,
    search: initialSearch,
  });

  const fetchProducts = useCallback(async (f: Filters) => {
    setLoading(true);
    try {
      const url = buildProductsUrl(f);
      const res = await fetch(url);
      const data: ProductsResponse = await res.json();
      setProducts(data.products);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts(filters);
  }, [filters, fetchProducts]);

  function handleFiltersChange(newFilters: Filters) {
    setFilters({ ...newFilters, category: categorySlug });
  }

  const activeFilterCount = [
    filters.minPrice || filters.maxPrice,
    filters.goldPurity,
    filters.goldColour,
    filters.gemstone,
  ].filter(Boolean).length;

  const currentSort = SORT_OPTIONS.find((o) => o.value === filters.sort) ?? SORT_OPTIONS[0];

  return (
    <>
      <main style={{ background: 'var(--ivory)' }}>
        {/* Page Header */}
        <section
          className="py-14 md:py-20 text-center border-b"
          style={{ borderColor: 'var(--gold-border-20)' }}
        >
          <div className="max-w-2xl mx-auto px-6">
            <p
              className="text-[11px] tracking-widest uppercase mb-3 opacity-60"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              Diamonday Collection
            </p>
            <h1
              className="text-4xl md:text-6xl font-light mb-4"
              style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
            >
              {filters.search ? `"${filters.search}"` : title}
            </h1>
            {filters.search && (
              <p
                className="text-sm opacity-60 mb-2"
                style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
              >
                Search results
              </p>
            )}
            {subtitle && !filters.search && (
              <p
                className="text-sm leading-relaxed opacity-70"
                style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
              >
                {subtitle}
              </p>
            )}
          </div>
        </section>

        {/* Toolbar */}
        <div
          className="sticky top-[72px] z-20 border-b"
          style={{ background: 'var(--ivory)', borderColor: 'var(--gold-border-20)' }}
        >
          <div className="max-w-[1400px] mx-auto px-6 py-3 flex items-center justify-between gap-4">
            {/* Filter toggle */}
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className="flex items-center gap-2 text-xs tracking-widest uppercase transition-opacity hover:opacity-70"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              <SlidersHorizontal size={14} />
              Filters
              {activeFilterCount > 0 && (
                <span
                  className="w-4 h-4 rounded-full text-[10px] flex items-center justify-center"
                  style={{ background: 'var(--plum)', color: 'var(--gold-light)' }}
                >
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Count */}
            <span
              className="text-xs opacity-50 hidden md:block"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              {loading ? '—' : `${total} piece${total !== 1 ? 's' : ''}`}
            </span>

            {/* Sort */}
            <div className="relative">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-2 text-xs tracking-widest uppercase transition-opacity hover:opacity-70"
                style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
              >
                {currentSort.label}
                <ChevronDown size={12} />
              </button>
              <AnimatePresence>
                {sortOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-48 border shadow-lg z-30"
                    style={{ background: 'var(--ivory)', borderColor: 'var(--gold-border-20)' }}
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => {
                          setFilters((f) => ({ ...f, sort: opt.value, page: 1 }));
                          setSortOpen(false);
                        }}
                        className="w-full text-left px-4 py-3 text-xs tracking-wide transition-colors hover:opacity-70"
                        style={{
                          fontFamily: 'var(--font-sans)',
                          color: 'var(--plum)',
                          background: filters.sort === opt.value ? 'var(--pearl)' : 'transparent',
                        }}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="max-w-[1400px] mx-auto px-6 py-10 flex gap-10">
          {/* Sidebar filters — desktop */}
          <AnimatePresence>
            {filtersOpen && (
              <motion.aside
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 240, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="hidden md:block flex-shrink-0 overflow-hidden"
              >
                <div className="w-60">
                  <CatalogFilters
                    filters={filters}
                    onFiltersChange={handleFiltersChange}
                  />
                </div>
              </motion.aside>
            )}
          </AnimatePresence>

          {/* Mobile filter drawer */}
          <AnimatePresence>
            {filtersOpen && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 z-40 bg-black/40 md:hidden pointer-events-auto"
                  onClick={() => setFiltersOpen(false)}
                />
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ duration: 0.3 }}
                  className="fixed left-0 top-0 bottom-0 z-50 w-80 overflow-y-auto p-6 md:hidden"
                  style={{ background: 'var(--ivory)' }}
                >
                  <CatalogFilters
                    filters={filters}
                    onFiltersChange={(f) => {
                      handleFiltersChange(f);
                      setFiltersOpen(false);
                    }}
                    onClose={() => setFiltersOpen(false)}
                  />
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Product grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="flex flex-col gap-3">
                    <div className="aspect-square animate-pulse" style={{ background: 'var(--pearl)' }} />
                    <div className="h-3 w-3/4 animate-pulse rounded" style={{ background: 'var(--pearl)' }} />
                    <div className="h-3 w-1/2 animate-pulse rounded" style={{ background: 'var(--pearl)' }} />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="py-24 text-center">
                <p
                  className="text-lg mb-2"
                  style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
                >
                  No pieces found
                </p>
                <p
                  className="text-sm opacity-60"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                >
                  Try adjusting your filters
                </p>
                <button
                  onClick={() => handleFiltersChange({ category: categorySlug, sort: filters.sort, page: 1 })}
                  className="mt-6 px-6 py-2.5 text-xs tracking-widest uppercase border transition-opacity hover:opacity-70"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    color: 'var(--plum)',
                    borderColor: 'var(--gold-border-30)',
                  }}
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="mt-16 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => {
                      const p = i + 1;
                      const isActive = p === (filters.page ?? 1);
                      return (
                        <button
                          key={p}
                          onClick={() => setFilters((f) => ({ ...f, page: p }))}
                          className="w-9 h-9 text-xs border transition-colors"
                          style={{
                            fontFamily: 'var(--font-sans)',
                            borderColor: isActive ? 'var(--plum)' : 'var(--gold-border-30)',
                            background: isActive ? 'var(--plum)' : 'transparent',
                            color: isActive ? 'var(--gold-light)' : 'var(--plum)',
                          }}
                        >
                          {p}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Close sort dropdown on outside click */}
      {sortOpen && (
        <div
          className="fixed inset-0 z-10"
          onClick={() => setSortOpen(false)}
        />
      )}
    </>
  );
}

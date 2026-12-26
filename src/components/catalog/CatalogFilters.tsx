import { useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import type { CatalogFilters as CatalogFilterState } from '@/lib/catalog-types';

interface CatalogFiltersProps {
  filters: CatalogFilterState;
  onFiltersChange: (filters: CatalogFilterState) => void;
  onClose?: () => void;
}

const PRICE_RANGES = [
  { label: 'Under ₹25,000', min: '', max: '25000' },
  { label: '₹25,000 – ₹50,000', min: '25000', max: '50000' },
  { label: '₹50,000 – ₹1,00,000', min: '50000', max: '100000' },
  { label: '₹1,00,000 – ₹2,50,000', min: '100000', max: '250000' },
  { label: 'Above ₹2,50,000', min: '250000', max: '' },
];

const GOLD_PURITIES = ['9K', '14K', '18K', '22K'];
const GOLD_COLOURS = ['Yellow', 'White', 'Rose'];
const GEMSTONES = ['Ruby', 'Emerald', 'Sapphire', 'Diamond', 'Pearl'];

function FilterSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b py-4" style={{ borderColor: 'var(--gold-border-20)' }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between mb-3"
      >
        <span
          className="text-xs tracking-widest uppercase font-medium"
          style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
        >
          {title}
        </span>
        {open ? (
          <ChevronUp size={14} style={{ color: 'var(--plum)' }} />
        ) : (
          <ChevronDown size={14} style={{ color: 'var(--plum)' }} />
        )}
      </button>
      {open && <div>{children}</div>}
    </div>
  );
}

export default function CatalogFilters({ filters, onFiltersChange, onClose }: CatalogFiltersProps) {
  const activeCount = [
    filters.minPrice || filters.maxPrice,
    filters.goldPurity,
    filters.goldColour,
    filters.gemstone,
  ].filter(Boolean).length;

  function clearAll() {
    onFiltersChange({
      ...filters,
      minPrice: undefined,
      maxPrice: undefined,
      goldPurity: undefined,
      goldColour: undefined,
      gemstone: undefined,
      page: 1,
    });
  }

  function togglePriceRange(min: string, max: string) {
    const isActive = filters.minPrice === min && filters.maxPrice === max;
    onFiltersChange({
      ...filters,
      minPrice: isActive ? undefined : min || undefined,
      maxPrice: isActive ? undefined : max || undefined,
      page: 1,
    });
  }

  function togglePurity(p: string) {
    onFiltersChange({
      ...filters,
      goldPurity: filters.goldPurity === p ? undefined : p,
      page: 1,
    });
  }

  function toggleColour(c: string) {
    onFiltersChange({
      ...filters,
      goldColour: filters.goldColour === c ? undefined : c,
      page: 1,
    });
  }

  function toggleGemstone(g: string) {
    onFiltersChange({
      ...filters,
      gemstone: filters.gemstone === g ? undefined : g,
      page: 1,
    });
  }

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-2 pb-4 border-b" style={{ borderColor: 'var(--gold-border-20)' }}>
        <div className="flex items-center gap-2">
          <span
            className="text-xs tracking-widest uppercase font-medium"
            style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
          >
            Filters
          </span>
          {activeCount > 0 && (
            <span
              className="w-5 h-5 rounded-full text-[11px] flex items-center justify-center"
              style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
            >
              {activeCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {activeCount > 0 && (
            <button
              onClick={clearAll}
              className="text-[11px] tracking-widest uppercase underline opacity-60 hover:opacity-100 transition-opacity"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              Clear All
            </button>
          )}
          {onClose && (
            <button onClick={onClose} aria-label="Close filters">
              <X size={16} style={{ color: 'var(--plum)' }} />
            </button>
          )}
        </div>
      </div>

      {/* Price */}
      <FilterSection title="Price">
        <div className="flex flex-col gap-2">
          {PRICE_RANGES.map((r) => {
            const isActive = filters.minPrice === (r.min || undefined) && filters.maxPrice === (r.max || undefined);
            return (
              <button
                key={r.label}
                onClick={() => togglePriceRange(r.min, r.max)}
                className="flex items-center gap-2 text-left"
              >
                <span
                  className="w-3.5 h-3.5 border flex-shrink-0 flex items-center justify-center transition-colors"
                  style={{
                    borderColor: isActive ? 'var(--plum)' : 'var(--gold-border-30)',
                    background: isActive ? 'var(--plum)' : 'transparent',
                  }}
                >
                  {isActive && (
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                      <path d="M1 3L3 5L7 1" stroke="var(--gold-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span
                  className="text-xs"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)', opacity: isActive ? 1 : 0.7 }}
                >
                  {r.label}
                </span>
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Gold Purity */}
      <FilterSection title="Gold Purity">
        <div className="flex flex-wrap gap-2">
          {GOLD_PURITIES.map((p) => {
            const isActive = filters.goldPurity === p;
            return (
              <button
                key={p}
                onClick={() => togglePurity(p)}
                className="px-3 py-1.5 text-xs border transition-colors"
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
      </FilterSection>

      {/* Gold Colour */}
      <FilterSection title="Gold Colour">
        <div className="flex flex-wrap gap-2">
          {GOLD_COLOURS.map((c) => {
            const isActive = filters.goldColour === c;
            return (
              <button
                key={c}
                onClick={() => toggleColour(c)}
                className="px-3 py-1.5 text-xs border transition-colors"
                style={{
                  fontFamily: 'var(--font-sans)',
                  borderColor: isActive ? 'var(--plum)' : 'var(--gold-border-30)',
                  background: isActive ? 'var(--plum)' : 'transparent',
                  color: isActive ? 'var(--gold-light)' : 'var(--plum)',
                }}
              >
                {c}
              </button>
            );
          })}
        </div>
      </FilterSection>

      {/* Gemstone */}
      <FilterSection title="Gemstone">
        <div className="flex flex-col gap-2">
          {GEMSTONES.map((g) => {
            const isActive = filters.gemstone === g;
            return (
              <button
                key={g}
                onClick={() => toggleGemstone(g)}
                className="flex items-center gap-2 text-left"
              >
                <span
                  className="w-3.5 h-3.5 border flex-shrink-0 flex items-center justify-center transition-colors"
                  style={{
                    borderColor: isActive ? 'var(--plum)' : 'var(--gold-border-30)',
                    background: isActive ? 'var(--plum)' : 'transparent',
                  }}
                >
                  {isActive && (
                    <svg width="8" height="6" viewBox="0 0 8 6" fill="none">
                      <path d="M1 3L3 5L7 1" stroke="var(--gold-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
                <span
                  className="text-xs"
                  style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)', opacity: isActive ? 1 : 0.7 }}
                >
                  {g}
                </span>
              </button>
            );
          })}
        </div>
      </FilterSection>
    </div>
  );
}

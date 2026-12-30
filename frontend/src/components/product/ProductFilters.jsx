import { Star, X, RotateCcw } from 'lucide-react';
import { formatINR } from '../../utils/format.js';

export default function ProductFilters({
  params,
  meta,
  updateParam,
  clearAll,
  onClose,
}) {
  const selectedBrands = (params.get('brands') || '').split(',').filter(Boolean);
  const priceMin = Number(params.get('minPrice') || meta.priceRange?.min || 0);
  const priceMax = Number(params.get('maxPrice') || meta.priceRange?.max || 5000);
  const boundMin = meta.priceRange?.min || 0;
  const boundMax = meta.priceRange?.max || 5000;

  const toggleBrand = (brand) => {
    const next = selectedBrands.includes(brand)
      ? selectedBrands.filter((b) => b !== brand)
      : [...selectedBrands, brand];
    updateParam('brands', next.join(','), { page: 1 });
  };

  return (
    <div className="rounded-2xl border border-blush-100 bg-white p-5 shadow-card">
      <div className="mb-5 flex items-center justify-between">
        <h3 className="font-display text-xl text-cocoa">Filters</h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-rosegold hover:text-cocoa"
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
          {onClose && (
            <button type="button" onClick={onClose} className="text-cocoa-muted lg:hidden" aria-label="Close filters">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Categories */}
      <div className="border-t border-blush-50 py-4 first:border-t-0 first:pt-0">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa">Category</p>
        <div className="space-y-1.5">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-cocoa-light hover:text-cocoa">
            <input
              type="radio"
              name="category"
              checked={!params.get('category') || params.get('category') === 'all'}
              onChange={() => updateParam('category', '', { page: 1 })}
              className="accent-rosegold"
            />
            All Categories
          </label>
          {(meta.categories || []).map((c) => (
            <label key={c._id} className="flex cursor-pointer items-center gap-2.5 text-sm text-cocoa-light hover:text-cocoa">
              <input
                type="radio"
                name="category"
                checked={params.get('category') === c.slug}
                onChange={() => updateParam('category', c.slug, { page: 1 })}
                className="accent-rosegold"
              />
              <span className="flex-1">{c.name}</span>
              <span className="text-[11px] text-cocoa-muted">{c.productCount ?? ''}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div className="border-t border-blush-50 py-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa">Brand</p>
        <div className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
          {(meta.brands || []).map((brand) => (
            <label key={brand} className="flex cursor-pointer items-center gap-2.5 text-sm text-cocoa-light hover:text-cocoa">
              <input
                type="checkbox"
                checked={selectedBrands.includes(brand)}
                onChange={() => toggleBrand(brand)}
                className="rounded accent-rosegold"
              />
              {brand}
            </label>
          ))}
        </div>
      </div>

      {/* Price range */}
      <div className="border-t border-blush-50 py-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa">Price Range</p>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={boundMin}
            max={boundMax}
            value={params.get('minPrice') || ''}
            onChange={(e) => updateParam('minPrice', e.target.value, { page: 1 })}
            placeholder={String(boundMin)}
            aria-label="Minimum price"
            className="w-full rounded-xl border border-blush-100 bg-cream px-3 py-2 text-xs text-cocoa outline-none focus:border-rosegold"
          />
          <span className="text-cocoa-muted">–</span>
          <input
            type="number"
            min={boundMin}
            max={boundMax}
            value={params.get('maxPrice') || ''}
            onChange={(e) => updateParam('maxPrice', e.target.value, { page: 1 })}
            placeholder={String(priceMax)}
            aria-label="Maximum price"
            className="w-full rounded-xl border border-blush-100 bg-cream px-3 py-2 text-xs text-cocoa outline-none focus:border-rosegold"
          />
        </div>
        <div className="mt-2 flex justify-between text-[10px] text-cocoa-muted">
          <span>{formatINR(boundMin)}</span>
          <span>{formatINR(boundMax)}</span>
        </div>
      </div>

      {/* Rating */}
      <div className="border-t border-blush-50 py-4">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-cocoa">Customer Rating</p>
        <div className="space-y-1.5">
          {[4, 3, 2, 1].map((r) => (
            <label key={r} className="flex cursor-pointer items-center gap-2 text-sm text-cocoa-light hover:text-cocoa">
              <input
                type="radio"
                name="rating"
                checked={params.get('rating') === String(r)}
                onChange={() => updateParam('rating', String(r), { page: 1 })}
                className="accent-rosegold"
              />
              <span className="inline-flex items-center gap-0.5">
                {r} <Star className="h-3.5 w-3.5 fill-gold text-gold" /> &amp; above
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="border-t border-blush-50 pt-4">
        <label className="flex cursor-pointer items-center justify-between gap-2 text-sm text-cocoa-light">
          <span className="inline-flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={params.get('inStock') === 'true'}
              onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : '', { page: 1 })}
              className="rounded accent-rosegold"
            />
            In Stock Only
          </span>
          <span className={`h-2 w-2 rounded-full ${params.get('inStock') === 'true' ? 'bg-emerald-500' : 'bg-blush-200'}`} />
        </label>
      </div>
    </div>
  );
}

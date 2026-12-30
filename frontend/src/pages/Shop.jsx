import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X, Sparkles } from 'lucide-react';
import { catalogService } from '../services/catalogService.js';
import ProductCard from '../components/common/ProductCard.jsx';
import ProductFilters from '../components/product/ProductFilters.jsx';
import Pagination from '../components/common/Pagination.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Loader from '../components/common/Loader.jsx';

const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'newest', label: 'Newest' },
  { value: 'best-selling', label: 'Best Selling' },
  { value: 'top-rated', label: 'Top Rated' },
];

export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ categories: [], brands: [], priceRange: { min: 0, max: 5000 } });
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(params.get('search') || '');

  const updateParam = (key, value, extras = {}) => {
    const next = new URLSearchParams(params);
    if (value === '' || value === null || value === undefined) next.delete(key);
    else next.set(key, value);
    Object.entries(extras).forEach(([k, v]) => {
      if (v && String(v) !== '') next.set(k, String(v));
      else next.delete(k);
    });
    setParams(next);
  };

  const clearAll = () => {
    setSearchInput('');
    setParams(params.get('search') ? { search: params.get('search') } : {});
  };

  useEffect(() => {
    catalogService.getProducts({ limit: 1 })
      .then((d) => setMeta({
        categories: d.categories || [],
        brands: d.filters?.brands || [],
        priceRange: d.filters?.priceRange || { min: 0, max: 5000 },
      }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const query = {};
    params.forEach((value, key) => {
      if (value && key !== 'page') query[key] = value;
    });
    query.page = params.get('page') || 1;
    query.limit = 12;

    catalogService.getProducts(query)
      .then((d) => {
        setProducts(d.products);
        setPagination(d.pagination);
        if (d.categories?.length && !meta.categories.length) {
          setMeta((m) => ({ ...m, categories: d.categories, brands: d.filters?.brands || m.brands }));
        }
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [params.toString()]);

  const activeFilterCount = ['category', 'brands', 'minPrice', 'maxPrice', 'rating', 'inStock']
    .filter((k) => params.get(k)).length;

  const activeCategory = meta.categories.find((c) => c.slug === params.get('category'));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb & header */}
      <div className="mb-8 rounded-3xl bg-gradient-to-r from-blush-100/80 via-blush-50 to-cream px-6 py-8 sm:px-10">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-rosegold">
          <Sparkles className="h-3.5 w-3.5" /> Glowora Collection
        </div>
        <h1 className="mt-2 font-display text-3xl text-cocoa sm:text-4xl">
          {activeCategory ? activeCategory.name : params.get('search') ? `Results for “${params.get('search')}”` : 'Shop All Beauty'}
        </h1>
        <p className="mt-2 text-sm text-cocoa-muted">
          {activeCategory?.description || 'Discover clean, luxurious essentials curated for your everyday glow.'}
        </p>
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-28">
            <ProductFilters params={params} meta={meta} updateParam={updateParam} clearAll={clearAll} />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Toolbar */}
          <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-blush-100 bg-white p-3 shadow-card sm:flex-row sm:items-center sm:justify-between">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateParam('search', searchInput.trim(), { page: 1 });
              }}
              className="flex flex-1 items-center gap-2 rounded-xl bg-cream px-3"
            >
              <Search className="h-4 w-4 text-cocoa-muted" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products, brands..."
                className="w-full bg-transparent py-2.5 text-sm text-cocoa outline-none placeholder:text-cocoa-muted"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => { setSearchInput(''); updateParam('search', ''); }}
                  aria-label="Clear search"
                  className="text-cocoa-muted hover:text-cocoa"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-blush-100 px-4 py-2.5 text-xs font-semibold text-cocoa transition hover:border-rosegold lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4 text-rosegold" /> Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rosegold text-[9px] text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <select
                value={params.get('sort') || 'featured'}
                onChange={(e) => updateParam('sort', e.target.value === 'featured' ? '' : e.target.value, { page: 1 })}
                aria-label="Sort products"
                className="rounded-xl border border-blush-100 bg-cream px-3 py-2.5 text-xs font-medium text-cocoa outline-none focus:border-rosegold"
              >
                {sortOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-5 flex items-center justify-between text-xs text-cocoa-muted">
            <span>
              Showing {products.length} of {pagination.total} products
            </span>
            {activeFilterCount > 0 && (
              <button type="button" onClick={clearAll} className="font-semibold text-rosegold hover:underline">
                Clear all filters
              </button>
            )}
          </div>

          {loading ? (
            <Loader />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products matched your filters"
              description="Try adjusting your price, brand or category selections to discover more beauty favourites."
              actionLabel="Clear Filters"
              onAction={clearAll}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3">
                {products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              <Pagination
                page={pagination.page}
                pages={pagination.pages}
                onChange={(p) => {
                  updateParam('page', String(p));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {filterOpen && (
        <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
          <div className="absolute inset-0 bg-cocoa/50" onClick={() => setFilterOpen(false)} />
          <div className="relative z-10 h-full w-80 max-w-[90vw] overflow-y-auto bg-cream p-4 animate-slide-in">
            <ProductFilters
              params={params}
              meta={meta}
              updateParam={updateParam}
              clearAll={clearAll}
              onClose={() => setFilterOpen(false)}
            />
            <button
              type="button"
              onClick={() => setFilterOpen(false)}
              className="mt-4 w-full rounded-full bg-cocoa py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              Show {pagination.total} Products
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

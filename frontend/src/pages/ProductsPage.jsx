import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal, Sparkles, Tag, X, Zap } from 'lucide-react';
import { marketplaceAPI } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import ProductCard from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/Skeletons';
import EmptyState from '../components/EmptyState';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [shop, setShop] = useState(searchParams.get('shop') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '');
  const [availableOnly, setAvailableOnly] = useState(searchParams.get('available_only') === 'true');
  const [onSale, setOnSale] = useState(searchParams.get('on_sale') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  const debouncedSearch = useDebounce(search, 280);
  const debouncedMin = useDebounce(minPrice, 350);
  const debouncedMax = useDebounce(maxPrice, 350);

  // Sync incoming URL changes
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlCategory = searchParams.get('category') || '';
    const urlOnSale = searchParams.get('on_sale') === 'true';
    const urlSort = searchParams.get('sort') || 'newest';
    setSearch(urlSearch);
    setCategory(urlCategory);
    setOnSale(urlOnSale);
    setSort(urlSort);
  }, [searchParams]);

  useEffect(() => {
    marketplaceAPI
      .getCategories()
      .then((catRes) => setCategories(catRes.data || []))
      .catch(() => {});
  }, []);

  // Dynamically load shops matching the selected product category
  useEffect(() => {
    let active = true;
    marketplaceAPI
      .getShops(category ? { product_category: category } : undefined)
      .then((shopRes) => {
        if (!active) return;
        const list = shopRes.data || [];
        setShops(list);
        if (shop && !list.some((s) => String(s.id) === String(shop))) {
          setShop('');
        }
      })
      .catch(() => {
        if (active) setShops([]);
      });
    return () => {
      active = false;
    };
  }, [category]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    marketplaceAPI
      .getProducts({
        search: debouncedSearch || undefined,
        category: category || undefined,
        shop: shop || undefined,
        min_price: debouncedMin || undefined,
        max_price: debouncedMax || undefined,
        available_only: availableOnly ? 'true' : undefined,
        on_sale: onSale ? 'true' : undefined,
        sort,
      })
      .then((res) => {
        if (active) setProducts(res.data || []);
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedSearch, category, shop, debouncedMin, debouncedMax, availableOnly, onSale, sort]);

  const clearFilters = () => {
    setSearch('');
    setCategory('');
    setShop('');
    setMinPrice('');
    setMaxPrice('');
    setAvailableOnly(false);
    setOnSale(false);
    setSort('newest');
    setSearchParams({});
  };

  const handleCategorySelect = (catId) => {
    const nextCat = category === String(catId) ? '' : String(catId);
    setCategory(nextCat);
    const newParams = new URLSearchParams(searchParams);
    if (nextCat) {
      newParams.set('category', nextCat);
    } else {
      newParams.delete('category');
    }
    setSearchParams(newParams, { replace: true });
  };

  const FiltersPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <h3 className="font-extrabold text-slate-900 flex items-center gap-2 text-sm">
          <Filter className="w-4 h-4 text-emerald-600" />
          Refine Products
        </h3>
        <button
          onClick={clearFilters}
          className="text-xs font-bold text-emerald-600 hover:text-emerald-800 inline-flex items-center gap-1 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
      </div>

      {/* Campus Shop Filter */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
          Campus Store
        </label>
        <select
          value={shop}
          onChange={(e) => setShop(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 text-slate-800 cursor-pointer"
        >
          <option value="">{category ? 'All Stores in Category' : 'All Campus Stores'}</option>
          {shops.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Price Range */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
          Price Range (₹)
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min ₹"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-emerald-500 text-slate-800"
          />
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max ₹"
            className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold outline-none focus:bg-white focus:border-emerald-500 text-slate-800"
          />
        </div>
      </div>

      {/* Stock & Discount Toggles */}
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 accent-emerald-600 border-slate-300 cursor-pointer"
          />
          <span>In-Stock Only</span>
        </label>
        <label className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={onSale}
            onChange={(e) => setOnSale(e.target.checked)}
            className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 accent-emerald-600 border-slate-300 cursor-pointer"
          />
          <span className="inline-flex items-center gap-1 text-teal-700 font-bold">
            <Tag className="w-3.5 h-3.5" />
            Special Deals & Discounts
          </span>
        </label>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Quick-Commerce Aisle Pill Bar */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-emerald-600 fill-emerald-500" />
            Instant Campus Aisles (10-15 Min Pickup)
          </span>
          {(category || onSale || availableOnly || shop || minPrice || maxPrice || search) && (
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-800 hover:underline cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
          <button
            onClick={() => handleCategorySelect('')}
            className={`px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
              !category
                ? 'bg-emerald-950 text-white shadow-md shadow-emerald-950/20'
                : 'bg-white text-slate-700 border border-slate-200/90 hover:border-emerald-400 hover:text-emerald-600'
            }`}
          >
            All Items
          </button>

          <button
            onClick={() => setOnSale((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
              onSale
                ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
                : 'bg-teal-50 text-teal-900 border border-teal-200/80 hover:bg-teal-100'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>⚡ On Sale</span>
          </button>

          {categories.map((c) => {
            const isSelected = category === String(c.id);
            return (
              <button
                key={c.id}
                onClick={() => handleCategorySelect(c.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-white text-slate-700 border border-slate-200/90 hover:border-emerald-400 hover:text-emerald-600'
                }`}
              >
                <span>{c.name}</span>
                {c.product_count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {c.product_count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-7">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-24 bg-white rounded-3xl border border-slate-200/90 p-5 shadow-sm">
            {FiltersPanel}
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 space-y-5">
          {/* Top Search & Sort Bar */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search food, stationery, books, lab coats, snacks..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none text-sm transition-all text-slate-800"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 bg-white"
              >
                <SlidersHorizontal className="w-4 h-4 text-emerald-600" />
                Filters
              </button>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold text-slate-700 outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="newest">Sort: Newest</option>
                <option value="popular">Sort: Most Popular</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Active Filter Chips */}
          {(category || onSale || availableOnly || shop || minPrice || maxPrice || search) && (
            <div className="flex flex-wrap items-center gap-2 px-1">
              <span className="text-xs text-slate-500 font-semibold">Active filters:</span>
              {category && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Category: {categories.find((c) => String(c.id) === category)?.name || category}
                  <button onClick={() => handleCategorySelect(category)} className="hover:text-emerald-900">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {onSale && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
                  On Sale
                  <button onClick={() => setOnSale(false)} className="hover:text-teal-950">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {availableOnly && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  In Stock Only
                  <button onClick={() => setAvailableOnly(false)} className="hover:text-emerald-950">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {search && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">
                  Query: "{search}"
                  <button onClick={() => setSearch('')} className="hover:text-black">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
            </div>
          )}

          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-500 px-1">
            <span>
              Showing <strong className="text-slate-900">{products.length}</strong> verified campus items
            </span>
            <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              10-15 Min Pickup Ready
            </span>
          </div>

          {/* Product Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title={
                search || category || shop || minPrice || maxPrice || availableOnly || onSale
                  ? 'No matching campus products found'
                  : 'No products added yet'
              }
              description={
                search || category || shop || minPrice || maxPrice || availableOnly || onSale
                  ? 'Try adjusting your search query, price filters, or category aisle to discover available items.'
                  : 'Registered campus store owners have not added any products yet. Products will appear here as soon as they are added from the shopkeeper dashboard.'
              }
              action={
                (search || category || shop || minPrice || maxPrice || availableOnly || onSale) && (
                  <button
                    onClick={clearFilters}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors shadow"
                  >
                    Reset All Filters
                  </button>
                )
              }
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={() => setMobileFiltersOpen(false)} />
          <div className="relative ml-auto w-80 max-w-full bg-white h-full p-6 overflow-y-auto shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-extrabold text-lg text-slate-900">Filter Products</h3>
                <button
                  onClick={() => setMobileFiltersOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-100"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {FiltersPanel}
            </div>
            <button
              onClick={() => setMobileFiltersOpen(false)}
              className="mt-6 w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20"
            >
              Show {products.length} Products
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpDown, Filter, Search, Sparkles, Store, X, Zap } from 'lucide-react';
import { marketplaceAPI, shopCategoryAPI } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import ShopCard from '../components/ShopCard';
import CategoryIcon from '../components/CategoryIcon';
import { ShopCardSkeleton } from '../components/Skeletons';
import EmptyState from '../components/EmptyState';

export default function ShopsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialType = searchParams.get('shop_type') || 'All';

  const [shops, setShops] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedType, setSelectedType] = useState(initialType);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [ordering, setOrdering] = useState('name');
  const [loading, setLoading] = useState(true);

  const debouncedSearch = useDebounce(search, 300);

  // Load all active main shop categories
  useEffect(() => {
    shopCategoryAPI
      .list()
      .then((res) => {
        setCategories(res.data || []);
      })
      .catch(() => {
        setCategories([]);
      });
  }, []);

  // Sync state if URL query params change
  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat && cat !== selectedCategory) {
      setSelectedCategory(cat);
    }
  }, [searchParams]);

  // When selectedCategory changes, reset selectedType to 'All' unless matching
  const handleCategoryChange = (catIdentifier) => {
    setSelectedCategory(catIdentifier);
    setSelectedType('All');
    const newParams = new URLSearchParams(searchParams);
    if (catIdentifier === 'All') {
      newParams.delete('category');
      newParams.delete('shop_type');
    } else {
      newParams.set('category', catIdentifier);
      newParams.delete('shop_type');
    }
    setSearchParams(newParams, { replace: true });
  };

  const handleTypeChange = (typeIdentifier) => {
    setSelectedType(typeIdentifier);
    const newParams = new URLSearchParams(searchParams);
    if (typeIdentifier === 'All') {
      newParams.delete('shop_type');
    } else {
      newParams.set('shop_type', typeIdentifier);
    }
    setSearchParams(newParams, { replace: true });
  };

  // Find active category object for sub-types
  const activeCategoryObj =
    selectedCategory !== 'All'
      ? categories.find(
          (c) =>
            String(c.id) === String(selectedCategory) ||
            c.slug === selectedCategory ||
            c.name.toLowerCase() === selectedCategory.toLowerCase()
        )
      : null;

  const currentShopTypes = activeCategoryObj?.shop_types || [];

  // Fetch shops with dynamic category, shop_type, search, and ordering
  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = {
      search: debouncedSearch || undefined,
      ordering: ordering || undefined,
    };

    if (selectedCategory !== 'All') {
      params.category = selectedCategory;
    }

    if (selectedType !== 'All') {
      params.shop_type = selectedType;
    }

    marketplaceAPI
      .getShops(params)
      .then((res) => {
        if (active) setShops(res.data);
      })
      .catch(() => {
        if (active) setShops([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedSearch, selectedCategory, selectedType, ordering]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
            <Zap className="w-3.5 h-3.5 fill-emerald-500 text-emerald-600" />
            <span>10-15 Min Express Campus Pickup</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            All Campus Stores
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 max-w-2xl">
            Order directly from university canteens, stationery hubs, bakeries, daily marts, and print centers with instant counter pickup.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stores or locations..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none text-sm transition-all"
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

          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-600 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-400">Sort:</span>
            <select
              value={ordering}
              onChange={(e) => setOrdering(e.target.value)}
              className="bg-transparent font-bold text-slate-800 outline-none cursor-pointer"
            >
              <option value="name">Alphabetical (A - Z)</option>
              <option value="-name">Alphabetical (Z - A)</option>
              <option value="-created_at">Newest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Category Filter Aisles */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-emerald-600" />
            Campus Store Aisles
          </span>
          {selectedCategory !== 'All' && (
            <button
              onClick={() => handleCategoryChange('All')}
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 hover:underline cursor-pointer"
            >
              View All Stores
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 hide-scrollbar">
          <button
            onClick={() => handleCategoryChange('All')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all cursor-pointer shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-emerald-950 text-white shadow-md shadow-emerald-950/20'
                : 'bg-white text-slate-700 border border-slate-200/90 hover:border-emerald-400 hover:text-emerald-600'
            }`}
          >
            <Store className="w-4 h-4" />
            <span>All Stores</span>
          </button>

          {categories.map((cat) => {
            const isSelected =
              selectedCategory === String(cat.id) ||
              selectedCategory === cat.slug ||
              selectedCategory.toLowerCase() === cat.name.toLowerCase();

            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryChange(String(cat.id))}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-bold'
                    : 'bg-white text-slate-700 border border-slate-200/90 hover:border-emerald-400 hover:text-emerald-600'
                }`}
              >
                <CategoryIcon name={cat.name} icon={cat.icon} className="w-4 h-4" />
                <span>{cat.name}</span>
                {cat.shop_count !== undefined && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {cat.shop_count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Dynamic Sub-Category / Shop Types for Selected Main Category */}
      {selectedCategory !== 'All' && currentShopTypes.length > 0 && (
        <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-100 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-950 uppercase tracking-wider">
            <Filter className="w-3.5 h-3.5 text-emerald-600" />
            {activeCategoryObj?.name} Specialized Types:
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleTypeChange('All')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedType === 'All'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white text-emerald-700 border border-emerald-200 hover:bg-emerald-50'
              }`}
            >
              All {activeCategoryObj?.name} ({currentShopTypes.length})
            </button>

            {currentShopTypes.map((st) => {
              const isSelected = selectedType === String(st.id) || selectedType === st.name;
              return (
                <button
                  key={st.id}
                  onClick={() => handleTypeChange(String(st.id))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600 text-white shadow-xs font-bold'
                      : 'bg-white text-slate-700 border border-slate-200 hover:border-emerald-300 hover:text-emerald-600'
                  }`}
                >
                  {st.name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Shops Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <ShopCardSkeleton key={i} />
          ))}
        </div>
      ) : shops.length === 0 ? (
        <EmptyState
          icon={Store}
          title={
            search || selectedCategory !== 'All' || selectedType !== 'All'
              ? 'No campus shops match your filters'
              : 'No registered campus shops yet'
          }
          description={
            search || selectedCategory !== 'All' || selectedType !== 'All'
              ? 'Try adjusting your search terms or clearing category filters to discover more campus stores.'
              : 'Campus stores will appear here as soon as merchants complete their registration and are approved.'
          }
          action={
            (search || selectedCategory !== 'All' || selectedType !== 'All') && (
              <button
                onClick={() => {
                  setSearch('');
                  handleCategoryChange('All');
                }}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors shadow"
              >
                Reset All Filters
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
            <span>
              Showing {shops.length} verified {shops.length === 1 ? 'store' : 'stores'}
              {activeCategoryObj ? ` in ${activeCategoryObj.name}` : ''}
            </span>
            <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Campus Ordering
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {shops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

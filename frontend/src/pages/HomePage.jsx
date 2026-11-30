import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Laptop,
  Percent,
  Printer,
  Search,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  ShoppingBasket,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Zap,
} from 'lucide-react';
import { marketplaceAPI, shopCategoryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import ShopCard from '../components/ShopCard';
import ShopCategoryCard from '../components/ShopCategoryCard';
import { ProductCardSkeleton, ShopCardSkeleton } from '../components/Skeletons';

const QUICK_SUGGESTIONS = [
  'Cold Coffee',
  'Notebooks',
  'Sandwiches',
  'Lab Coat',
  'Thesis Print',
  'Samosa',
  'Earphones',
];

export default function HomePage() {
  const { isAuthenticated, isCustomer } = useAuth();
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [summary, setSummary] = useState({ active_products: 0, approved_shops: 0, campus_members: 0 });
  const [categories, setCategories] = useState([]);
  const [shopCategories, setShopCategories] = useState([]);
  const [shops, setShops] = useState([]);
  const [popularProducts, setPopularProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [offerProducts, setOfferProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [sumRes, catRes, shopCatRes, shopRes, popRes, recRes, offRes] = await Promise.all([
          marketplaceAPI.getSummary(),
          marketplaceAPI.getCategories(),
          shopCategoryAPI.list(),
          marketplaceAPI.getShops(),
          marketplaceAPI.getProducts({ sort: 'popular', limit: 8 }),
          marketplaceAPI.getProducts({ sort: 'newest', limit: 8 }),
          marketplaceAPI.getProducts({ on_sale: 'true', limit: 4 }),
        ]);
        if (!active) return;
        setSummary(sumRes.data);
        setCategories(catRes.data);
        setShopCategories(shopCatRes.data || []);
        setShops(shopRes.data.slice(0, 6));
        setPopularProducts(popRes.data);
        setRecentProducts(recRes.data);
        setOfferProducts(offRes.data);
      } catch {
        // handled gracefully by empty states
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroSearch.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
  };

  const handleQuickChip = (term) => {
    navigate(`/products?search=${encodeURIComponent(term)}`);
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Top Quick-Commerce Announcement Strip - Zomato/Blinkit Punchy Strip */}
      <div className="bg-gradient-to-r from-rose-600 via-red-600 to-amber-500 text-white text-xs font-black py-2.5 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shrink-0 shadow-2xs">
              ⚡ 10-15 Min Ready
            </span>
            <span className="truncate">
              Order from university canteens, stationery & daily marts • Zero recess queues!
            </span>
          </div>
          <Link
            to="/products?on_sale=true"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 hover:bg-white text-white hover:text-slate-900 transition-colors shrink-0 font-black text-[11px]"
          >
            <Percent className="w-3.5 h-3.5 text-amber-300" />
            <span>Campus Deals</span>
          </Link>
        </div>
      </div>

      {/* Hero Section (Blinkit / Zomato Quick-Commerce Style) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E112A] to-[#0F172A] text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 p-6 sm:p-10 lg:p-14 shadow-xl border border-rose-950/40">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-rose-600 blur-3xl" />
          <div className="absolute -bottom-32 right-0 w-[30rem] h-[30rem] rounded-full bg-amber-500 blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-500/20 backdrop-blur-md border border-rose-400/30 text-xs sm:text-sm font-black text-rose-300">
            <Zap className="w-4 h-4 fill-amber-400 text-amber-400" />
            <span>Instant Counter Pickup Across All University Stores</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
            Campus Food, Books & Essentials,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-rose-400 to-amber-200">
              Ready in 10 Mins ⚡
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto leading-relaxed">
            Order ahead from university cafeterias, stationery centers, electronics hubs, and book depots. Collect directly at the counter with zero queue waiting.
          </p>

          {/* Quick Commerce Search Input */}
          <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center bg-white rounded-2xl p-1.5 shadow-2xl border-2 border-white/40 focus-within:border-emerald-500 transition-all">
              <Search className="w-5 h-5 text-slate-400 ml-3.5 shrink-0" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder='Search "cold coffee", "notebooks", "samosa", "lab coat", "printouts"...'
                className="w-full px-3 py-2.5 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm transition-all cursor-pointer shrink-0 shadow-sm shadow-emerald-600/30"
              >
                Search
              </button>
            </div>
          </form>

          {/* Quick Search Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-xs">
            <span className="text-slate-400 font-semibold mr-1">Trending:</span>
            {QUICK_SUGGESTIONS.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => handleQuickChip(term)}
                className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 font-bold transition-all cursor-pointer"
              >
                {term}
              </button>
            ))}
          </div>

          {/* Micro Stat Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-white">{summary.active_products || '45+'}</div>
              <p className="text-[11px] font-bold text-slate-300 uppercase">Live Products</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-emerald-400">{summary.approved_shops || '7'}</div>
              <p className="text-[11px] font-bold text-slate-300 uppercase">Verified Stores</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-amber-300">10-15m</div>
              <p className="text-[11px] font-bold text-slate-300 uppercase">Average Pickup</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
              <div className="text-xl sm:text-2xl font-black text-teal-300">0%</div>
              <p className="text-[11px] font-bold text-slate-300 uppercase">Recess Queue</p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Quick-Commerce Category Grid (Blinkit Style Icon Cards) */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Quick Category Aisles
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Pick your campus aisle for quick item browsing
              </p>
            </div>
            <Link
              to="/products"
              className="text-xs sm:text-sm font-extrabold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              See all items <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
            {[
              { id: 'canteen', name: 'Canteen & Food', icon: UtensilsCrossed, color: 'bg-amber-50 text-amber-600 border-amber-200' },
              { id: 'stationery', name: 'Stationery', icon: BookOpen, color: 'bg-indigo-50 text-indigo-600 border-indigo-200' },
              { id: 'groceries', name: 'Hostel Mart', icon: ShoppingBasket, color: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
              { id: 'electronics', name: 'Electronics', icon: Laptop, color: 'bg-purple-50 text-purple-600 border-purple-200' },
              { id: 'printing', name: 'Printing & Xerox', icon: Printer, color: 'bg-blue-50 text-blue-600 border-blue-200' },
              { id: 'clothing', name: 'Apparel & Labs', icon: Shirt, color: 'bg-rose-50 text-rose-600 border-rose-200' },
              { id: 'personal', name: 'Care & Grooming', icon: Sparkles, color: 'bg-pink-50 text-pink-600 border-pink-200' },
              { id: 'all-shops', name: 'Campus Shops', icon: Store, color: 'bg-sky-50 text-sky-600 border-sky-200' },
            ].map((cat, i) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.id}
                  to={cat.id === 'all-shops' ? '/shops' : `/products?search=${encodeURIComponent(cat.name.split(' ')[0])}`}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-500 p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-md transition-all group"
                >
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-2 border ${cat.color} group-hover:scale-105 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 leading-tight">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Special Campus Flash Offers */}
        {offerProducts.length > 0 && (
          <section className="bg-gradient-to-br from-amber-500/10 via-emerald-500/10 to-teal-500/10 rounded-3xl p-6 sm:p-8 border-2 border-amber-300/60 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
                  <Percent className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Flash Campus Offers & Discounts
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Discounted student bundles active right now across campus stores
                  </p>
                </div>
              </div>
              <Link
                to="/products?on_sale=true"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-emerald-600 text-xs sm:text-sm font-extrabold text-white w-fit transition-colors shadow-xs"
              >
                <span>View All Offers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
              {offerProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Popular Campus Products (With Stepper Buttons) */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Most Ordered by Students
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Instant cart addition with live quantity stepper
                </p>
              </div>
            </div>
            <Link
              to="/products?sort=popular"
              className="text-xs sm:text-sm font-extrabold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              See all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : popularProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        {/* Featured Campus Shops */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Featured University Stores
                </h2>
                <p className="text-xs sm:text-sm text-slate-500">
                  Verified campus outlets ready to prepare your pickup
                </p>
              </div>
            </div>
            <Link
              to="/shops"
              className="text-xs sm:text-sm font-extrabold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
            >
              All stores <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <ShopCardSkeleton key={i} />)
              : shops.map((shop) => <ShopCard key={shop.id} shop={shop} />)}
          </div>
        </section>

        {/* Dedicated Shop Categories Section */}
        {shopCategories.length > 0 && (
          <section>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Campus Store Categories
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Browse stores by official university category & specialty shop types
                  </p>
                </div>
              </div>
              <Link
                to="/shops"
                className="text-xs sm:text-sm font-extrabold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1 self-start sm:self-auto"
              >
                Browse all stores <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {shopCategories.map((sc) => (
                <ShopCategoryCard key={sc.id} category={sc} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Stocked Products */}
        <section>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Fresh Stock Arrivals
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Newly added campus stationery, tech items, and canteen specials
              </p>
            </div>
            <Link
              to="/products?sort=newest"
              className="text-xs sm:text-sm font-extrabold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              Browse all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : recentProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        {/* How It Works (Quick-Commerce 3-Step Bento) */}
        <section className="bg-slate-100/70 rounded-3xl p-8 sm:p-12 border border-slate-200">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              ⚡ CampusCart Quick-Commerce
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              How Quick Pickup Works
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Save 20-30 minutes every day between classes and lecture breaks
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-lg">
                1
              </div>
              <h3 className="font-black text-base text-slate-900">Browse & Add in 1 Tap</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Add snacks, printing requests, stationery, or groceries from multiple shops into a single cart.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-black text-lg">
                2
              </div>
              <h3 className="font-black text-base text-slate-900">Choose Pickup Slot</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Select your convenient pickup window—like recess, lunch break, or after class hours.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-lg">
                3
              </div>
              <h3 className="font-black text-base text-slate-900">Skip Queues & Grab Order</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Walk up directly to the shop's express pickup counter, flash your Order ID, and take your packed bag.
              </p>
            </div>
          </div>
        </section>

        {/* Campus Vendor CTA - Strictly Hidden for logged-in Customers */}
        {!isAuthenticated && !isCustomer && (
          <section className="rounded-3xl bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-amber-300">
                <Store className="w-4 h-4" />
                Run a Shop on Campus?
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                Bring Your Campus Store Online with CampusCart
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Manage live stock, receive pre-paid and counter-pickup orders before recess, and eliminate chaotic counter lines with your free merchant portal.
              </p>
            </div>
            <Link
              to="/become-shopkeeper"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition-all"
            >
              <span>Become a Shopkeeper</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </section>
        )}
      </div>
    </div>
  );
}

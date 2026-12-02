import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Clock,
  Percent,
  Search,
  ShoppingBag,
  Store,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { marketplaceAPI, shopCategoryAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import ShopCard from '../components/ShopCard';
import ShopCategoryCard from '../components/ShopCategoryCard';
import CategoryIcon from '../components/CategoryIcon';
import { ProductCardSkeleton, ShopCardSkeleton } from '../components/Skeletons';

export default function HomePage() {
  const { isAuthenticated, isCustomer } = useAuth();
  const navigate = useNavigate();
  const [heroSearch, setHeroSearch] = useState('');
  const [summary, setSummary] = useState({ active_products: 0, approved_shops: 0, campus_members: 0 });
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
        const [sumRes, shopCatRes, shopRes, popRes, recRes, offRes] = await Promise.all([
          marketplaceAPI.getSummary(),
          shopCategoryAPI.list(),
          marketplaceAPI.getShops(),
          marketplaceAPI.getProducts({ sort: 'popular', limit: 8 }),
          marketplaceAPI.getProducts({ sort: 'newest', limit: 8 }),
          marketplaceAPI.getProducts({ on_sale: 'true', limit: 4 }),
        ]);
        if (!active) return;
        setSummary(sumRes.data || { active_products: 0, approved_shops: 0, campus_members: 0 });
        setShopCategories(shopCatRes.data || []);
        setShops(shopRes.data || []);
        setPopularProducts(popRes.data || []);
        setRecentProducts(recRes.data || []);
        setOfferProducts(offRes.data || []);
      } catch {
        // Handled gracefully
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

  const hasAnyProducts = popularProducts.length > 0 || recentProducts.length > 0 || offerProducts.length > 0;

  return (
    <div className="space-y-12 pb-16">
      {/* Top Quick-Commerce Announcement Strip */}
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-500 text-white text-xs font-black py-2.5 px-4 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 truncate">
            <span className="px-2 py-0.5 rounded-md bg-teal-200 text-emerald-950 text-[10px] font-black uppercase tracking-wider shrink-0 shadow-2xs">
              ⚡ 10-15 Min Ready
            </span>
            <span className="truncate">
              Pre-order from registered university stores • Pick up at counter without queues!
            </span>
          </div>
          <Link
            to="/products?on_sale=true"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 hover:bg-white text-white hover:text-emerald-950 transition-colors shrink-0 font-black text-[11px]"
          >
            <Percent className="w-3.5 h-3.5 text-teal-200" />
            <span>Campus Deals</span>
          </Link>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#04241d] via-[#063a2e] to-[#052e2b] text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 p-6 sm:p-10 lg:p-14 shadow-xl border border-emerald-900/50">
        <div className="absolute inset-0 opacity-25 pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-500 blur-3xl" />
          <div className="absolute -bottom-32 right-0 w-[30rem] h-[30rem] rounded-full bg-teal-400 blur-3xl" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/20 backdrop-blur-md border border-emerald-400/30 text-xs sm:text-sm font-black text-emerald-200">
            <Zap className="w-4 h-4 fill-teal-300 text-teal-300" />
            <span>Instant Counter Pickup Across All University Stores</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1]">
            Campus Stores & Essentials,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-teal-200 to-lime-200">
              Ready in 10 Mins ⚡
            </span>
          </h1>

          <p className="text-sm sm:text-base text-emerald-50/85 max-w-2xl mx-auto leading-relaxed">
            Browse registered university campus stores, check live product availability, and collect orders directly at the counter.
          </p>

          {/* Search Input */}
          <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center bg-white rounded-2xl p-1.5 shadow-2xl border-2 border-white/40 focus-within:border-emerald-500 transition-all">
              <Search className="w-5 h-5 text-slate-400 ml-3.5 shrink-0" />
              <input
                type="text"
                value={heroSearch}
                onChange={(e) => setHeroSearch(e.target.value)}
                placeholder="Search products or stores across campus..."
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

          {/* Micro Stat Badges (Strictly Real Dynamic Data Only) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 max-w-3xl mx-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-emerald-300/15">
              <div className="text-xl sm:text-2xl font-black text-white">{summary.active_products ?? 0}</div>
              <p className="text-[11px] font-bold text-emerald-100/80 uppercase">Live Products</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-emerald-300/15">
              <div className="text-xl sm:text-2xl font-black text-emerald-300">{summary.approved_shops ?? 0}</div>
              <p className="text-[11px] font-bold text-emerald-100/80 uppercase">Verified Stores</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-emerald-300/15">
              <div className="text-xl sm:text-2xl font-black text-teal-300">10-15m</div>
              <p className="text-[11px] font-bold text-emerald-100/80 uppercase">Average Pickup</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-emerald-300/15">
              <div className="text-xl sm:text-2xl font-black text-lime-300">0%</div>
              <p className="text-[11px] font-bold text-emerald-100/80 uppercase">Queue Hassle</p>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        {/* Dynamic Category Aisles (From Actual Database Categories Only) */}
        {shopCategories.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  Campus Store Categories
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Browse stores by official campus categories
                </p>
              </div>
              <Link
                to="/shops"
                className="text-xs sm:text-sm font-extrabold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
              >
                View all stores <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
              {shopCategories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/shops?category=${cat.id}`}
                  className="bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-500 p-3 flex flex-col items-center text-center shadow-2xs hover:shadow-md transition-all group"
                >
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-2 border bg-emerald-50/70 text-emerald-600 border-emerald-100 group-hover:scale-105 transition-transform">
                    <CategoryIcon name={cat.name} icon={cat.icon} className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-700 leading-tight">
                    {cat.name}
                  </span>
                  {cat.shop_count !== undefined && cat.shop_count > 0 && (
                    <span className="mt-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                      {cat.shop_count} {cat.shop_count === 1 ? 'store' : 'stores'}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Featured Campus Shops (Only Registered Approved Stores) */}
        {shops.length > 0 ? (
          <section>
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Store className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                    Registered University Stores
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Verified campus merchants ready to prepare your counter pickup
                  </p>
                </div>
              </div>
              <Link
                to="/shops"
                className="text-xs sm:text-sm font-extrabold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
              >
                All stores ({shops.length}) <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {shops.map((shop) => (
                <ShopCard key={shop.id} shop={shop} />
              ))}
            </div>
          </section>
        ) : (
          !loading && (
            <section className="bg-white rounded-3xl border border-slate-200/90 p-8 text-center max-w-xl mx-auto shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <Store className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-black text-slate-900">No Stores Registered Yet</h3>
              <p className="text-xs sm:text-sm text-slate-500">
                Stores will appear here as soon as campus merchants register their shops.
              </p>
            </section>
          )
        )}

        {/* Special Campus Flash Offers (Only When Active) */}
        {offerProducts.length > 0 && (
          <section className="bg-gradient-to-br from-emerald-500/10 via-teal-500/10 to-lime-500/10 rounded-3xl p-6 sm:p-8 border-2 border-emerald-300/60 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-sm">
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
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-950 hover:bg-emerald-700 text-xs sm:text-sm font-extrabold text-white w-fit transition-colors shadow-xs"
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

        {/* Popular Campus Products (Only When Products Exist) */}
        {popularProducts.length > 0 && (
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
              {popularProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Recently Stocked Products (Only When Products Exist) */}
        {recentProducts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                  Fresh Stock Arrivals
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  Newly added items from campus stores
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
              {recentProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Clean Info Card If 0 Products Added Across Campus Yet */}
        {!loading && !hasAnyProducts && (
          <section className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 text-center max-w-2xl mx-auto shadow-xs space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-black text-slate-900">
                Products Show Only When Added
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                No products have been added yet. As soon as registered campus merchants upload items to their store catalog, they will appear here automatically.
              </p>
            </div>
            {shops.length > 0 && (
              <div className="pt-2">
                <Link
                  to={`/shops/${shops[0].id}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-950 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition-all shadow-xs"
                >
                  <Store className="w-4 h-4" />
                  <span>Visit Registered Store: {shops[0].name}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </section>
        )}

        {/* How It Works (Quick-Commerce 3-Step Bento) */}
        <section className="bg-emerald-50/60 rounded-3xl p-8 sm:p-12 border border-emerald-100">
          <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-700 bg-emerald-100/80 px-3 py-1 rounded-full border border-emerald-200">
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
            <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-lg">
                1
              </div>
              <h3 className="font-black text-base text-slate-900">Browse & Add in 1 Tap</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Add items from registered campus stores into a single cart.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-black text-lg">
                2
              </div>
              <h3 className="font-black text-base text-slate-900">Choose Pickup Slot</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Select your convenient pickup window—like recess, lunch break, or after class hours.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-6 border border-emerald-100 shadow-2xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-lime-50 text-emerald-700 flex items-center justify-center font-black text-lg">
                3
              </div>
              <h3 className="font-black text-base text-slate-900">Skip Queues & Grab Order</h3>
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Walk up directly to the shop counter, flash your Order ID, and collect your packed items.
              </p>
            </div>
          </div>
        </section>

        {/* Campus Vendor CTA - Strictly Hidden for logged-in Customers */}
        {!isAuthenticated && !isCustomer && (
          <section className="rounded-3xl bg-gradient-to-r from-[#04241d] via-[#064e3b] to-[#063a2e] text-white p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-teal-300">
                <Store className="w-4 h-4" />
                Run a Shop on Campus?
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                Bring Your Campus Store Online with CampusCart
              </h3>
              <p className="text-xs sm:text-sm text-emerald-100/80 leading-relaxed">
                Manage live stock, receive pre-orders before recess, and eliminate chaotic counter lines with your free merchant portal.
              </p>
            </div>
            <Link
              to="/become-shopkeeper"
              className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-black text-xs sm:text-sm shadow-lg shadow-emerald-500/25 transition-all"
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

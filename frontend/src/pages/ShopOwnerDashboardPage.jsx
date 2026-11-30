import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit3,
  ExternalLink,
  Eye,
  Filter,
  IndianRupee,
  Layers,
  LayoutDashboard,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  Trash2,
  TrendingUp,
  Upload,
  User,
  X,
  Zap,
} from 'lucide-react';
import { formatINR, getErrorMessage, marketplaceAPI, shopCategoryAPI, shopOwnerAPI } from '../services/api';
import { useToast } from '../context/ToastContext';
import DashboardLayout from '../layouts/DashboardLayout';
import { OrderStatusBadge, PaymentStatusBadge, ShopApprovalBadge } from '../components/StatusBadge';
import EmptyState from '../components/EmptyState';

const EMPTY_PRODUCT_FORM = {
  name: '',
  category: '',
  description: '',
  price: '',
  discount_price: '',
  stock_quantity: 10,
  low_stock_threshold: 5,
  is_available: true,
  is_featured: false,
  image: null,
};

// Helper: Filter product categories to ONLY those matching the shop's registered category and shop type
const getRelevantCategoriesForShop = (shop, allCategories) => {
  if (!shop || !allCategories?.length) return allCategories || [];
  const shopCat = (shop.category_name || '').toLowerCase();
  const shopType = (shop.shop_type_name || '').toLowerCase();

  let targetSlugs = [];

  if (shopCat.includes('food') || shopCat.includes('beverage')) {
    targetSlugs = ['bakery-cafes', 'food-canteen'];
  } else if (shopCat.includes('stationery') || shopCat.includes('education')) {
    targetSlugs = ['stationery-books', 'printing-services'];
  } else if (shopCat.includes('electronic') || shopCat.includes('tech')) {
    targetSlugs = ['electronics-accessories'];
  } else if (shopCat.includes('grocery') || shopCat.includes('daily')) {
    targetSlugs = ['groceries-daily-needs'];
  } else if (shopCat.includes('fashion') || shopCat.includes('lifestyle')) {
    targetSlugs = ['apparel-merchandise'];
  } else if (shopCat.includes('sports') || shopCat.includes('fitness')) {
    targetSlugs = ['sports-fitness'];
  } else if (shopCat.includes('beauty') || shopCat.includes('personal')) {
    targetSlugs = ['groceries-daily-needs'];
  } else if (shopCat.includes('other') || shopCat.includes('service')) {
    targetSlugs = ['printing-services'];
  }

  const filtered = allCategories.filter((c) => targetSlugs.includes(c.slug));
  return filtered.length > 0 ? filtered : allCategories;
};

// Helper: Pick the most specific default category for the shop
const getDefaultCategoryForShop = (shop, relevantCategories) => {
  if (!relevantCategories?.length) return null;
  const shopType = (shop?.shop_type_name || '').toLowerCase();

  if (
    shopType.includes('bake') ||
    shopType.includes('bakery') ||
    shopType.includes('cake') ||
    shopType.includes('cafe') ||
    shopType.includes('coffee') ||
    shopType.includes('sweet') ||
    shopType.includes('ice cream')
  ) {
    const match = relevantCategories.find((c) => c.slug === 'bakery-cafes');
    if (match) return match;
  }

  if (shopType.includes('print') || shopType.includes('photo') || shopType.includes('xerox')) {
    const match = relevantCategories.find((c) => c.slug === 'printing-services');
    if (match) return match;
  }

  return relevantCategories[0];
};

const NEXT_ACTION_META = {
  ACCEPTED: {
    label: 'Accept Order',
    icon: CheckCircle2,
    cls: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs',
  },
  REJECTED: {
    label: 'Reject Order',
    icon: X,
    cls: 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200',
  },
  PREPARING: {
    label: 'Start Preparing',
    icon: Zap,
    cls: 'bg-blue-600 hover:bg-blue-700 text-white shadow-xs',
  },
  READY_FOR_PICKUP: {
    label: 'Mark Ready for Pickup',
    icon: Package,
    cls: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs',
  },
  COMPLETED: {
    label: 'Mark Completed / Handed Over',
    icon: Check,
    cls: 'bg-slate-900 hover:bg-slate-800 text-white shadow-xs',
  },
};

export default function ShopOwnerDashboardPage() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [shopCategories, setShopCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [productSearch, setProductSearch] = useState('');
  const [stockFilter, setStockFilter] = useState('all');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState('ALL');
  const [orderSearch, setOrderSearch] = useState('');

  // Shop & Category resolution
  const shop = dashboard?.shop;
  const metrics = dashboard?.metrics || {};
  const relevantCategories = getRelevantCategoriesForShop(shop, categories);
  const defaultCategory = getDefaultCategoryForShop(shop, relevantCategories);

  // Product modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  // Shop profile form
  const [shopForm, setShopForm] = useState(null);
  const [shopFiles, setShopFiles] = useState({ logo: null, banner: null });
  const [savingShop, setSavingShop] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [dashRes, prodRes, ordRes, catRes, shopCatRes] = await Promise.all([
        shopOwnerAPI.getDashboard(),
        shopOwnerAPI.getProducts(),
        shopOwnerAPI.getOrders(),
        marketplaceAPI.getCategories(),
        shopCategoryAPI.list(),
      ]);
      setDashboard(dashRes.data);
      setProducts(prodRes.data);
      setOrders(ordRes.data);
      setCategories(catRes.data);
      setShopCategories(shopCatRes.data || []);
      const s = dashRes.data.shop;
      setShopForm({
        name: s.name || '',
        category: s.category || '',
        shop_type: s.shop_type || '',
        description: s.description || '',
        location: s.location || '',
        opening_time: s.opening_time ? s.opening_time.slice(0, 5) : '',
        closing_time: s.closing_time ? s.closing_time.slice(0, 5) : '',
        contact_number: s.contact_number || '',
        contact_email: s.contact_email || '',
        is_active: s.is_active,
      });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Unable to load shop dashboard.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const refreshProducts = async () => {
    const { data } = await shopOwnerAPI.getProducts({
      search: productSearch || undefined,
      stock_filter: stockFilter !== 'all' ? stockFilter : undefined,
    });
    setProducts(data);
  };

  const refreshOrders = async () => {
    const { data } = await shopOwnerAPI.getOrders({
      status: orderStatusFilter !== 'ALL' ? orderStatusFilter : undefined,
    });
    setOrders(data);
  };

  useEffect(() => {
    if (!loading) refreshProducts().catch(() => {});
  }, [productSearch, stockFilter]);

  useEffect(() => {
    if (!loading) refreshOrders().catch(() => {});
  }, [orderStatusFilter]);

  const openAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      ...EMPTY_PRODUCT_FORM,
      category: defaultCategory?.id ? String(defaultCategory.id) : '',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name,
      category: prod.category ? String(prod.category) : (defaultCategory?.id ? String(defaultCategory.id) : ''),
      description: prod.description || '',
      price: prod.price,
      discount_price: prod.discount_price || '',
      stock_quantity: prod.stock_quantity,
      low_stock_threshold: prod.low_stock_threshold || 5,
      is_available: prod.is_available,
      is_featured: prod.is_featured,
      image: null,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const fd = new FormData();
      fd.append('name', productForm.name);
      const catToSave = productForm.category || (defaultCategory?.id ? String(defaultCategory.id) : '');
      if (catToSave) fd.append('category', catToSave);
      fd.append('description', productForm.description);
      fd.append('price', productForm.price);
      if (productForm.discount_price !== '' && productForm.discount_price !== null) {
        fd.append('discount_price', productForm.discount_price);
      } else {
        fd.append('discount_price', '');
      }
      fd.append('stock_quantity', productForm.stock_quantity);
      fd.append('low_stock_threshold', productForm.low_stock_threshold);
      fd.append('is_available', productForm.is_available ? 'true' : 'false');
      fd.append('is_featured', productForm.is_featured ? 'true' : 'false');
      if (productForm.image) fd.append('image', productForm.image);

      if (editingProduct) {
        await shopOwnerAPI.updateProduct(editingProduct.id, fd);
        toast.success('Product updated successfully!');
      } else {
        await shopOwnerAPI.createProduct(fd);
        toast.success('New product added to your shop!');
      }
      setProductModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not save product.'));
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (prod) => {
    if (!window.confirm(`Delete "${prod.name}" permanently from your shop?`)) return;
    try {
      await shopOwnerAPI.deleteProduct(prod.id);
      toast.info('Product deleted.');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleQuickStockToggle = async (prod, patch) => {
    try {
      await shopOwnerAPI.updateProduct(prod.id, patch);
      toast.success('Inventory updated!');
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleOrderTransition = async (orderId, nextStatus) => {
    let status_note = '';
    if (nextStatus === 'REJECTED') {
      const reason = window.prompt('Reason for rejecting this order:', 'Item temporarily unavailable');
      if (reason === null) return;
      status_note = reason;
    }
    try {
      await shopOwnerAPI.updateOrderStatus(orderId, { order_status: nextStatus, status_note });
      toast.success(`Order status updated to ${nextStatus.replaceAll('_', ' ')}.`);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handlePaymentStatusChange = async (orderId, payment_status) => {
    try {
      await shopOwnerAPI.updateOrderStatus(orderId, { payment_status });
      toast.success(`Payment status marked as ${payment_status}.`);
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleSaveShopProfile = async (e) => {
    e.preventDefault();
    setSavingShop(true);
    try {
      const fd = new FormData();
      Object.entries(shopForm).forEach(([k, v]) => {
        if (v !== null && v !== undefined) fd.append(k, String(v));
      });
      if (shopFiles.logo) fd.append('logo', shopFiles.logo);
      if (shopFiles.banner) fd.append('banner', shopFiles.banner);

      await shopOwnerAPI.updateMyShop(fd);
      toast.success('Shop profile updated!');
      setShopFiles({ logo: null, banner: null });
      await loadAll();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSavingShop(false);
    }
  };

  const tabs = [
    { key: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { key: 'orders', label: 'Incoming Orders', icon: ShoppingBag, badge: metrics.pending_orders || 0 },
    { key: 'products', label: 'Products & Stock', icon: Package, badge: metrics.low_stock_count || 0 },
    { key: 'analytics', label: 'Sales Analytics', icon: BarChart3 },
    { key: 'profile', label: 'Shop Profile', icon: Store },
  ];

  // Filtered products for products tab
  const displayedProducts = products.filter((p) => {
    if (productCategoryFilter !== 'all' && p.category !== parseInt(productCategoryFilter, 10)) {
      return false;
    }
    return true;
  });

  // Filtered orders for orders tab
  const displayedOrders = orders.filter((o) => {
    if (!orderSearch) return true;
    const query = orderSearch.toLowerCase();
    return (
      o.order_number?.toLowerCase().includes(query) ||
      o.customer_name?.toLowerCase().includes(query) ||
      o.customer_phone?.toLowerCase().includes(query) ||
      o.customer_student_id?.toLowerCase().includes(query)
    );
  });

  // Discount calculation helper for modal
  const regularPriceNum = parseFloat(productForm.price) || 0;
  const discountPriceNum = parseFloat(productForm.discount_price) || 0;
  const hasDiscount = discountPriceNum > 0 && discountPriceNum < regularPriceNum;
  const discountPercent = hasDiscount
    ? Math.round(((regularPriceNum - discountPriceNum) / regularPriceNum) * 100)
    : 0;

  // Header quick actions
  const headerActions = shop ? (
    <div className="flex items-center gap-2">
      <a
        href={`/shops/${shop.slug || shop.id}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition shadow-2xs hover:border-slate-300"
        title="Open public store page in new tab"
      >
        <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
        <span className="hidden sm:inline">Storefront</span>
      </a>
      <button
        onClick={openAddProduct}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shadow-xs cursor-pointer active:scale-95"
      >
        <Plus className="w-4 h-4 text-emerald-400" />
        <span>Add Product</span>
      </button>
    </div>
  ) : null;

  return (
    <DashboardLayout
      title={shop ? shop.name : 'Shop Owner Dashboard'}
      subtitle={shop ? `${shop.location} • ${shop.shop_type_name || shop.category_name || 'Campus Merchant'}` : 'Manage your campus store'}
      badgeText="Shop Manager Portal"
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      headerActions={headerActions}
    >
      {loading && !dashboard ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin" />
          <p className="text-xs font-bold text-slate-500 tracking-wide uppercase">Loading Merchant Portal...</p>
        </div>
      ) : !shop ? (
        <EmptyState
          icon={Store}
          title="No Shop Linked Yet"
          description="Your shop manager account does not have a shop assigned yet. Contact the campus administrator."
        />
      ) : (
        <div className="space-y-6">
          {/* Shop Approval Status Notice if not approved */}
          {shop.approval_status !== 'APPROVED' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex flex-wrap items-center justify-between gap-4 shadow-xs">
              <div className="flex items-center gap-3 text-sm text-amber-900">
                <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <p className="font-bold">Store Verification In Progress</p>
                  <p className="text-xs text-amber-800">
                    Your shop status is currently <strong>{shop.approval_status}</strong>. Only approved shops are visible in the public student marketplace.
                  </p>
                </div>
              </div>
              <ShopApprovalBadge status={shop.approval_status} />
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Store Status Welcome Banner */}
              <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white p-6 sm:p-8 shadow-xl border border-slate-800">
                <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 text-[11px] font-bold text-emerald-400">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      Live Merchant Dashboard
                    </div>
                    <div>
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                        Welcome, {shop.name}!
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-300 max-w-xl mt-1">
                        Manage your live orders, counter pickups, inventory levels, and campus sales from one centralized portal.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
                        <Store className="w-3.5 h-3.5 text-emerald-400" />
                        {shop.shop_type_name || shop.category_name}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300">
                        <Clock className="w-3.5 h-3.5 text-blue-400" />
                        {shop.opening_time ? `${shop.opening_time.slice(0, 5)} - ${shop.closing_time?.slice(0, 5) || ''}` : 'All Day'}
                      </span>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border font-bold ${
                        shop.is_active
                          ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-300'
                          : 'bg-rose-950/60 border-rose-800/80 text-rose-300'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${shop.is_active ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                        {shop.is_active ? 'Store Active & Open' : 'Store Temporarily Closed'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={openAddProduct}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add New Product
                    </button>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs uppercase tracking-wider transition-all border border-slate-700 shadow-sm cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 text-slate-300" />
                      View All Orders ({metrics.total_orders || 0})
                    </button>
                  </div>
                </div>
              </div>

              {/* Bento Grid KPI Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                {/* 1. Total Sales / Revenue (Hero Highlight) */}
                <div className="sm:col-span-2 lg:col-span-2 rounded-2xl p-5 bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-white border border-slate-800 shadow-lg shadow-slate-950/20 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-colors" />
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Gross Sales Volume</span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                      <IndianRupee className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-3xl font-black text-white tracking-tight">{formatINR(metrics.total_sales || 0)}</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800 text-xs">
                    <span className="text-slate-400">Completed Orders Revenue:</span>
                    <span className="font-extrabold text-emerald-400">{formatINR(metrics.completed_sales || 0)}</span>
                  </div>
                </div>

                {/* 2. Pending Orders Card */}
                <div className={`rounded-2xl p-5 border shadow-xs transition-all ${
                  (metrics.pending_orders || 0) > 0
                    ? 'bg-amber-50/80 border-amber-300/80 ring-2 ring-amber-400/20'
                    : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Pending Orders</span>
                    <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                      <Clock className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">{metrics.pending_orders || 0}</p>
                  <p className={`text-xs font-bold mt-2 ${
                    (metrics.pending_orders || 0) > 0 ? 'text-amber-700' : 'text-slate-400'
                  }`}>
                    {(metrics.pending_orders || 0) > 0 ? '⚡ Needs confirmation' : 'All orders attended'}
                  </p>
                </div>

                {/* 3. In Progress / Active Orders */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">In Prep / Ready</span>
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Zap className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">{metrics.active_orders || 0}</p>
                  <p className="text-xs font-semibold text-slate-500 mt-2">Active counter slots</p>
                </div>

                {/* 4. Fulfilled / Completed Orders */}
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Fulfilled Pickups</span>
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">{metrics.completed_orders || 0}</p>
                  <p className="text-xs font-semibold text-slate-500 mt-2">of {metrics.total_orders || 0} total orders</p>
                </div>

                {/* 5. Inventory & Low Stock Radar */}
                <div className={`rounded-2xl p-5 border shadow-xs ${
                  (metrics.low_stock_count || 0) > 0
                    ? 'bg-rose-50/80 border-rose-300/80 ring-2 ring-rose-400/20'
                    : 'bg-white border-slate-200'
                }`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Stock Alerts</span>
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      (metrics.low_stock_count || 0) > 0 ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  </div>
                  <p className="text-2xl font-black text-slate-900 tracking-tight">{metrics.low_stock_count || 0}</p>
                  <p className={`text-xs font-bold mt-2 ${
                    (metrics.low_stock_count || 0) > 0 ? 'text-rose-700' : 'text-emerald-700'
                  }`}>
                    {(metrics.low_stock_count || 0) > 0 ? 'Items below threshold' : 'All items in stock'}
                  </p>
                </div>
              </div>

              {/* Two Column Command Center */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Incoming Orders Stream (7 cols) */}
                <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-base">Recent Counter Orders</h3>
                        <p className="text-xs text-slate-500">Latest student orders placed for pickup</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setActiveTab('orders')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                    >
                      <span>Manage All</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {dashboard.recent_orders.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center p-6 bg-slate-50/70 rounded-2xl border border-dashed border-slate-200">
                      <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 mb-3 shadow-2xs">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                      <p className="font-bold text-slate-800 text-sm">No incoming orders yet</p>
                      <p className="text-xs text-slate-500 max-w-sm mt-1">
                        When campus students place orders for your store, they will appear here live with instant accept and prep controls.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {dashboard.recent_orders.map((ord) => (
                        <div key={ord.id} className="py-4 first:pt-0 last:pb-0 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-black text-sm text-slate-900 tracking-tight">
                                {ord.order_number}
                              </span>
                              <OrderStatusBadge status={ord.order_status} />
                              <PaymentStatusBadge status={ord.payment_status} />
                            </div>
                            <span className="font-black text-base text-slate-900">
                              {formatINR(ord.total_amount)}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between text-xs text-slate-600 bg-slate-50/90 rounded-xl p-3 border border-slate-100 gap-2">
                            <div>
                              <p className="font-bold text-slate-800">
                                {ord.customer_name}
                                {ord.customer_phone ? ` • ${ord.customer_phone}` : ''}
                              </p>
                              <p className="text-slate-500 mt-0.5">
                                {ord.items.length} item(s): {ord.items.map((i) => `${i.product_name_snapshot} × ${i.quantity}`).join(', ')}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="inline-flex items-center gap-1 font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                                <Clock className="w-3 h-3" />
                                {ord.pickup_time}
                              </span>
                            </div>
                          </div>

                          {ord.allowed_shop_transitions?.length > 0 && (
                            <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                              {ord.allowed_shop_transitions.map((st) => {
                                const meta = NEXT_ACTION_META[st];
                                if (!meta) return null;
                                const ActionIcon = meta.icon;
                                return (
                                  <button
                                    key={st}
                                    onClick={() => handleOrderTransition(ord.id, st)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition active:scale-95 ${meta.cls}`}
                                  >
                                    <ActionIcon className="w-3.5 h-3.5" />
                                    <span>{meta.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Inventory Alerts & Quick Replenish (5 cols) */}
                <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-5">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                        <AlertTriangle className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-900 text-base">Low-Stock Watch</h3>
                        <p className="text-xs text-slate-500">Products needing inventory attention</p>
                      </div>
                    </div>
                    <button
                      onClick={openAddProduct}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>New Product</span>
                    </button>
                  </div>

                  {dashboard.low_stock_products.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-extrabold text-sm text-emerald-900">Inventory is Healthy</p>
                        <p className="text-xs text-emerald-700 mt-0.5 leading-relaxed">
                          All active catalog products have stock quantities above their minimum safety thresholds.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.low_stock_products.map((p) => (
                        <div
                          key={p.id}
                          className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 hover:border-amber-200 transition-colors flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center border border-slate-200">
                              {p.image_url ? (
                                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                              ) : (
                                <Package className="w-5 h-5 text-slate-400" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-sm text-slate-900 truncate">{p.name}</p>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                  p.stock_quantity === 0
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-amber-100 text-amber-800'
                                }`}>
                                  {p.stock_quantity === 0 ? 'Out of Stock' : `${p.stock_quantity} left`}
                                </span>
                                <span className="text-xs text-slate-400">• Threshold: {p.low_stock_threshold || 5}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => handleQuickStockToggle(p, { stock_quantity: p.stock_quantity + 10 })}
                              className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer transition shadow-2xs"
                              title="Add 10 units"
                            >
                              +10
                            </button>
                            <button
                              onClick={() => handleQuickStockToggle(p, { stock_quantity: p.stock_quantity + 25 })}
                              className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer transition shadow-2xs"
                              title="Add 25 units"
                            >
                              +25
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Store Performance Quick Tip */}
                  <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-100 text-xs text-blue-900 space-y-1">
                    <p className="font-extrabold flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-blue-600" />
                      Merchant Pro-Tip
                    </p>
                    <p className="text-blue-800/90 leading-relaxed">
                      Keep your counter pickup inventory updated before peak campus recess hours (12:00 PM - 2:00 PM) to minimize order cancellations.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: INCOMING ORDERS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              {/* Order Filters & Search Bar */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search by order #, student name, ID or phone..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition"
                    />
                    {orderSearch && (
                      <button
                        onClick={() => setOrderSearch('')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 font-semibold self-end sm:self-center">
                    Showing <strong className="text-slate-800">{displayedOrders.length}</strong> of {orders.length} orders
                  </div>
                </div>

                {/* Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                  {['ALL', 'PENDING', 'ACCEPTED', 'PREPARING', 'READY_FOR_PICKUP', 'COMPLETED', 'REJECTED', 'CANCELLED'].map(
                    (st) => {
                      const count = st === 'ALL'
                        ? orders.length
                        : orders.filter((o) => o.order_status === st).length;
                      const isActive = orderStatusFilter === st;
                      return (
                        <button
                          key={st}
                          onClick={() => setOrderStatusFilter(st)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all ${
                            isActive
                              ? 'bg-slate-900 text-white shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200/80 hover:border-slate-300'
                          }`}
                        >
                          <span>{st.replaceAll('_', ' ')}</span>
                          <span
                            className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                              isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {count}
                          </span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              {/* Orders List */}
              {displayedOrders.length === 0 ? (
                <EmptyState
                  icon={ShoppingBag}
                  title="No orders found"
                  description={
                    orderSearch || orderStatusFilter !== 'ALL'
                      ? 'No orders match your active filter criteria. Try resetting filters.'
                      : 'Orders placed by students for your campus shop will appear here.'
                  }
                />
              ) : (
                <div className="space-y-4">
                  {displayedOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-6 space-y-4 shadow-xs hover:border-slate-300 transition-all"
                    >
                      {/* Order Header */}
                      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                        <div className="space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="font-mono font-black text-lg text-slate-900 tracking-tight">
                              {ord.order_number}
                            </span>
                            <OrderStatusBadge status={ord.order_status} />
                            <PaymentStatusBadge status={ord.payment_status} />
                          </div>
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                            <span>
                              Student: <strong className="text-slate-900">{ord.customer_name}</strong>
                            </span>
                            {ord.customer_phone && (
                              <a href={`tel:${ord.customer_phone}`} className="text-blue-600 hover:underline flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {ord.customer_phone}
                              </a>
                            )}
                            {ord.customer_student_id && (
                              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md font-mono text-[11px] font-bold">
                                ID: {ord.customer_student_id}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right space-y-1.5">
                          <div className="text-2xl font-black text-slate-900 tracking-tight">
                            {formatINR(ord.total_amount)}
                          </div>
                          <div className="flex items-center justify-end gap-2 text-xs">
                            <span className="text-slate-400 font-medium">{ord.payment_method_display || 'Online'}</span>
                            <select
                              value={ord.payment_status}
                              onChange={(e) => handlePaymentStatusChange(ord.id, e.target.value)}
                              className="text-xs font-bold px-2 py-1 rounded-lg border border-slate-200 bg-slate-50 cursor-pointer outline-none hover:border-slate-300"
                            >
                              <option value="PENDING">Payment: Pending</option>
                              <option value="PAID">Payment: Paid</option>
                              <option value="FAILED">Payment: Failed</option>
                              <option value="REFUNDED">Payment: Refunded</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Pickup Timing Banner */}
                      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-2xl bg-blue-50/80 border border-blue-100 text-xs text-blue-900">
                        <div className="flex items-center gap-2 font-bold">
                          <Clock className="w-4 h-4 text-blue-600 shrink-0" />
                          <span>Scheduled Pickup Slot: <strong>{ord.pickup_time}</strong></span>
                        </div>
                        {ord.created_at && (
                          <span className="text-blue-700/80">Placed at {new Date(ord.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        )}
                      </div>

                      {ord.customer_notes && (
                        <div className="px-4 py-2.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-xs text-amber-900 italic">
                          <strong>Student Note:</strong> "{ord.customer_notes}"
                        </div>
                      )}

                      {/* Order Items Table */}
                      <div className="rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50/50">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-100/80 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                            <tr>
                              <th className="px-4 py-2.5">Item</th>
                              <th className="px-4 py-2.5 text-center">Qty</th>
                              <th className="px-4 py-2.5 text-right">Unit Price</th>
                              <th className="px-4 py-2.5 text-right">Subtotal</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {ord.items.map((item) => (
                              <tr key={item.id} className="hover:bg-white transition-colors">
                                <td className="px-4 py-2.5 font-bold text-slate-800">
                                  {item.product_name_snapshot}
                                </td>
                                <td className="px-4 py-2.5 text-center font-bold text-slate-700">
                                  {item.quantity}
                                </td>
                                <td className="px-4 py-2.5 text-right text-slate-600">
                                  {formatINR(item.unit_price)}
                                </td>
                                <td className="px-4 py-2.5 text-right font-black text-slate-900">
                                  {formatINR(item.subtotal)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Action Transitions */}
                      {ord.allowed_shop_transitions?.length > 0 && (
                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                          {ord.allowed_shop_transitions.map((st) => {
                            const meta = NEXT_ACTION_META[st];
                            if (!meta) return null;
                            const ActionIcon = meta.icon;
                            return (
                              <button
                                key={st}
                                onClick={() => handleOrderTransition(ord.id, st)}
                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition active:scale-95 ${meta.cls}`}
                              >
                                <ActionIcon className="w-4 h-4" />
                                <span>{meta.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PRODUCTS & STOCK */}
          {activeTab === 'products' && (
            <div className="space-y-6">
              {/* Controls Bar */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-4 sm:p-5 shadow-xs space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1">
                    <div className="relative w-full sm:w-64">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        value={productSearch}
                        onChange={(e) => setProductSearch(e.target.value)}
                        placeholder="Search products..."
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm outline-none focus:bg-white focus:border-blue-500 transition"
                      />
                    </div>

                    <select
                      value={stockFilter}
                      onChange={(e) => setStockFilter(e.target.value)}
                      className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 outline-none cursor-pointer hover:border-slate-300"
                    >
                      <option value="all">All Stock Statuses</option>
                      <option value="low">Low Stock (≤ 5) Only</option>
                      <option value="out">Out of Stock Only</option>
                    </select>

                    {relevantCategories.length > 1 ? (
                      <select
                        value={productCategoryFilter}
                        onChange={(e) => setProductCategoryFilter(e.target.value)}
                        className="px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 outline-none cursor-pointer hover:border-slate-300"
                      >
                        <option value="all">All Shop Categories</option>
                        {relevantCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-600">
                        <Tag className="w-3.5 h-3.5 text-slate-400" />
                        <span>{relevantCategories[0]?.name || shop?.category_name}</span>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={openAddProduct}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-emerald-600/20 active:scale-95 cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Product</span>
                  </button>
                </div>

                {/* Stock Summary Badges */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                  <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold">
                    Total: {products.length} Items
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                    In Stock: {products.filter((p) => p.stock_quantity > p.low_stock_threshold).length}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-amber-50 text-amber-700 font-bold border border-amber-200">
                    Low Stock: {products.filter((p) => p.is_low_stock && p.stock_quantity > 0).length}
                  </span>
                  <span className="px-3 py-1 rounded-xl bg-rose-50 text-rose-700 font-bold border border-rose-200">
                    Out of Stock: {products.filter((p) => p.stock_quantity === 0).length}
                  </span>
                </div>
              </div>

              {/* Products Table */}
              <div className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-xs">
                {displayedProducts.length === 0 ? (
                  <div className="p-12 text-center">
                    <EmptyState
                      icon={Package}
                      title="No products found"
                      description="No products match your search or filters. Click '+ Add New Product' to start building your menu or catalog."
                    />
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider font-extrabold text-slate-500">
                        <tr>
                          <th className="px-5 py-4">Product Details</th>
                          <th className="px-4 py-4">Category</th>
                          <th className="px-4 py-4">Price</th>
                          <th className="px-4 py-4">Inventory Level</th>
                          <th className="px-4 py-4 text-center">Active Status</th>
                          <th className="px-5 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {displayedProducts.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3.5">
                                <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                                  {p.image_url ? (
                                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <Package className="w-5 h-5 text-slate-400" />
                                  )}
                                </div>
                                <div className="min-w-0">
                                  <p className="font-extrabold text-slate-900 truncate max-w-[220px]">{p.name}</p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    {p.is_featured && (
                                      <span className="px-2 py-0.2 rounded-md bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-extrabold uppercase">
                                        Featured
                                      </span>
                                    )}
                                    <span className="text-xs text-slate-400 truncate max-w-[180px]">{p.description}</span>
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4 text-slate-600 font-semibold text-xs">
                              {p.category_name || 'General'}
                            </td>

                            <td className="px-4 py-4">
                              <div className="font-black text-slate-900 text-base">{formatINR(p.effective_price)}</div>
                              {p.discount_percent > 0 && (
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-xs text-slate-400 line-through">{formatINR(p.price)}</span>
                                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.2 rounded">
                                    {p.discount_percent}% OFF
                                  </span>
                                </div>
                              )}
                            </td>

                            <td className="px-4 py-4">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`font-black text-sm px-2.5 py-1 rounded-xl border ${
                                    p.stock_quantity === 0
                                      ? 'bg-rose-50 border-rose-200 text-rose-700'
                                      : p.is_low_stock
                                      ? 'bg-amber-50 border-amber-200 text-amber-700'
                                      : 'bg-slate-50 border-slate-200 text-slate-800'
                                  }`}
                                >
                                  {p.stock_quantity}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    onClick={() => handleQuickStockToggle(p, { stock_quantity: p.stock_quantity + 10 })}
                                    className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[11px] font-bold text-slate-700 cursor-pointer transition"
                                    title="Add +10 stock"
                                  >
                                    +10
                                  </button>
                                  <button
                                    onClick={() => handleQuickStockToggle(p, { stock_quantity: p.stock_quantity + 25 })}
                                    className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[11px] font-bold text-emerald-700 border border-emerald-200 cursor-pointer transition"
                                    title="Add +25 stock"
                                  >
                                    +25
                                  </button>
                                </div>
                              </div>
                            </td>

                            <td className="px-4 py-4 text-center">
                              <button
                                onClick={() => handleQuickStockToggle(p, { is_available: !p.is_available })}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-all ${
                                  !p.is_available
                                    ? 'bg-slate-100 text-slate-600 border border-slate-200'
                                    : p.stock_quantity === 0
                                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                }`}
                                title="Click to toggle availability"
                              >
                                {!p.is_available ? 'Deactivated' : p.stock_quantity === 0 ? 'Out of Stock' : 'Active'}
                              </button>
                            </td>

                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  onClick={() => openEditProduct(p)}
                                  className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 cursor-pointer transition"
                                  title="Edit product details"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p)}
                                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 cursor-pointer transition"
                                  title="Delete product"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: SALES ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              {/* Analytics Summary Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Revenue</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{formatINR(metrics.total_sales || 0)}</p>
                  <p className="text-xs text-emerald-600 font-bold mt-1">From valid campus orders</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Completed Orders</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{metrics.completed_orders || 0}</p>
                  <p className="text-xs text-slate-500 font-semibold mt-1">Successfully picked up</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Catalog Size</p>
                  <p className="text-2xl font-black text-slate-900 mt-1">{metrics.total_products || 0}</p>
                  <p className="text-xs text-slate-500 font-semibold mt-1">Listed products & snacks</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Low Stock Attention</p>
                  <p className="text-2xl font-black text-amber-600 mt-1">{metrics.low_stock_count || 0}</p>
                  <p className="text-xs text-slate-500 font-semibold mt-1">Items below threshold</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Best Selling Leaderboard */}
                <div className="lg:col-span-6 bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      Top Performing Products
                    </h3>
                    <span className="text-xs font-bold text-slate-400">By units sold</span>
                  </div>

                  {dashboard.best_selling_products.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No product sales recorded yet. Once orders are fulfilled, top sellers will rank here.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {dashboard.best_selling_products.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-4 rounded-2xl bg-slate-50/80 border border-slate-100 hover:border-slate-200 transition"
                        >
                          <div className="flex items-center gap-3.5">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${
                              idx === 0
                                ? 'bg-amber-100 text-amber-800'
                                : idx === 1
                                ? 'bg-slate-200 text-slate-700'
                                : idx === 2
                                ? 'bg-amber-700/10 text-amber-900'
                                : 'bg-slate-100 text-slate-500'
                            }`}>
                              #{idx + 1}
                            </div>
                            <div>
                              <p className="font-bold text-sm text-slate-900">{item.name}</p>
                              <p className="text-xs text-slate-500 font-semibold">{item.units_sold} unit(s) ordered</p>
                            </div>
                          </div>
                          <span className="font-black text-sm text-emerald-600">{formatINR(item.revenue)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 7-Day Performance Bars & Monthly Summary */}
                <div className="lg:col-span-6 space-y-6">
                  {/* Daily 7-Day Stats */}
                  <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                        <BarChart3 className="w-4 h-4 text-blue-600" />
                        Daily Order Trends (Past 7 Days)
                      </h3>
                      <span className="text-xs font-bold text-slate-400">Daily Volume</span>
                    </div>

                    {dashboard.daily_stats.length === 0 ? (
                      <p className="text-xs text-slate-400 py-6 text-center">No orders recorded in the past 7 days.</p>
                    ) : (
                      <div className="space-y-3.5">
                        {dashboard.daily_stats.map((d) => {
                          const maxRev = Math.max(...dashboard.daily_stats.map((x) => x.revenue), 1);
                          const pct = Math.max((d.revenue / maxRev) * 100, 6);
                          return (
                            <div key={d.date} className="space-y-1.5">
                              <div className="flex justify-between items-center text-xs font-bold">
                                <span className="text-slate-700">{d.date}</span>
                                <div className="flex items-center gap-3">
                                  <span className="text-slate-500 font-semibold">{d.order_count} order(s)</span>
                                  <span className="text-slate-900 font-black">{formatINR(d.revenue)}</span>
                                </div>
                              </div>
                              <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Monthly Summary */}
                  <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <h3 className="font-extrabold text-slate-900 text-base">Monthly Turnover History</h3>
                      <span className="text-xs font-bold text-slate-400">Last 6 Months</span>
                    </div>

                    {dashboard.monthly_stats.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">No monthly stats accrued yet.</p>
                    ) : (
                      <div className="divide-y divide-slate-100">
                        {dashboard.monthly_stats.map((m) => (
                          <div key={m.month} className="py-2.5 flex items-center justify-between text-xs font-bold">
                            <span className="text-slate-800">{m.month}</span>
                            <span className="text-slate-500">{m.order_count} total order(s)</span>
                            <span className="text-emerald-600 font-black">{formatINR(m.revenue)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SHOP PROFILE */}
          {activeTab === 'profile' && shopForm && (
            <form onSubmit={handleSaveShopProfile} className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 max-w-4xl shadow-xs space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h2 className="text-xl font-black text-slate-900 tracking-tight">Shop Settings & Operating Schedule</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Configure your storefront details, contact channels, and pickup hours.</p>
                </div>
                <ShopApprovalBadge status={shop.approval_status} />
              </div>

              {/* Basic Identity */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Storefront Identity</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Shop Name *</label>
                    <input
                      required
                      value={shopForm.name}
                      onChange={(e) => setShopForm((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Shop Category / Type</label>
                    <div className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-sm font-semibold text-slate-700 flex items-center justify-between">
                      <span>
                        {shop?.shop_type_name
                          ? `${shop.shop_type_name} (${shop.category_name || 'Category'})`
                          : shop?.category_name || 'Assigned at Registration'}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider bg-slate-200/80 px-2 py-0.5 rounded">
                        Managed by Admin
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Campus Location / Stall *</label>
                    <input
                      required
                      value={shopForm.location}
                      onChange={(e) => setShopForm((p) => ({ ...p, location: e.target.value }))}
                      placeholder="e.g. Canteen Complex, Stall 4"
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Contact Phone Number</label>
                    <input
                      value={shopForm.contact_number}
                      onChange={(e) => setShopForm((p) => ({ ...p, contact_number: e.target.value }))}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                    />
                  </div>
                </div>
              </div>

              {/* Operating Hours & Active Toggle */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Operating Schedule & Store Status</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Daily Opening Time
                    </label>
                    <input
                      type="time"
                      value={shopForm.opening_time}
                      onChange={(e) => setShopForm((p) => ({ ...p, opening_time: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      Daily Closing Time
                    </label>
                    <input
                      type="time"
                      value={shopForm.closing_time}
                      onChange={(e) => setShopForm((p) => ({ ...p, closing_time: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <p className="font-bold text-sm text-slate-900">Accepting Campus Orders</p>
                    <p className="text-xs text-slate-500">Toggle off to temporarily pause new student pickup orders</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shopForm.is_active}
                      onChange={(e) => setShopForm((p) => ({ ...p, is_active: e.target.checked }))}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">About Store</h3>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Storefront Description</label>
                  <textarea
                    rows={3}
                    value={shopForm.description}
                    onChange={(e) => setShopForm((p) => ({ ...p, description: e.target.value }))}
                    placeholder="Tell students about your menu, specialties, and counter service..."
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                  />
                </div>
              </div>

              {/* Media & Branding */}
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Branding & Visuals</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold uppercase text-slate-600">Shop Logo</label>
                    {shop?.logo_url && (
                      <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden">
                        <img src={shop.logo_url} alt="Shop Logo" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setShopFiles((f) => ({ ...f, logo: e.target.files?.[0] || null }))}
                      className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:bg-blue-50 file:text-blue-700 file:font-bold cursor-pointer"
                    />
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold uppercase text-slate-600">Shop Banner</label>
                    {shop?.banner_url && (
                      <div className="w-full h-16 rounded-xl bg-white border border-slate-200 overflow-hidden">
                        <img src={shop.banner_url} alt="Shop Banner" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setShopFiles((f) => ({ ...f, banner: e.target.files?.[0] || null }))}
                      className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:bg-blue-50 file:text-blue-700 file:font-bold cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Submit */}
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="submit"
                  disabled={savingShop}
                  className="px-6 py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-60"
                >
                  {savingShop ? 'Saving Profile...' : 'Save Profile Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto animate-fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl my-8 border border-slate-100">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  {editingProduct ? <Edit3 className="w-4 h-4" /> : <Plus className="w-5 h-5" />}
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 tracking-tight">
                    {editingProduct ? 'Edit Product Details' : 'Add New Product to Store'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingProduct ? 'Update pricing, inventory or availability' : 'List a new item for counter orders'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setProductModalOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Product Name *</label>
                <input
                  required
                  value={productForm.name}
                  onChange={(e) => setProductForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g. Grilled Cheese Sandwich, Notebook, Cold Coffee"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase text-slate-500">Category</label>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
                      Scoped to {shop?.category_name || 'Store'}
                    </span>
                  </div>

                  {relevantCategories.length <= 1 ? (
                    <div className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs font-bold text-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <Tag className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{relevantCategories[0]?.name || shop?.shop_type_name || shop?.category_name}</span>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider text-slate-500 font-bold bg-white px-1.5 py-0.5 rounded border border-slate-200 shrink-0">
                        From Shop
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <select
                        value={productForm.category || defaultCategory?.id || ''}
                        onChange={(e) => setProductForm((f) => ({ ...f, category: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 outline-none cursor-pointer hover:border-slate-300 focus:bg-white focus:border-blue-500 transition"
                      >
                        {relevantCategories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <p className="text-[10px] text-slate-400">
                        Subcategories for {shop?.shop_type_name || shop?.category_name}
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Stock Quantity *</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={productForm.stock_quantity}
                    onChange={(e) => setProductForm((f) => ({ ...f, stock_quantity: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Regular MRP (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={productForm.price}
                    onChange={(e) => setProductForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="e.g. 50.00"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Discount Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    value={productForm.discount_price}
                    onChange={(e) => setProductForm((f) => ({ ...f, discount_price: e.target.value }))}
                    placeholder="Optional sale price"
                    className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                  />
                </div>
              </div>

              {hasDiscount && (
                <div className="px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-bold flex items-center justify-between">
                  <span>Student Discount Active</span>
                  <span>{discountPercent}% OFF (Save ₹{(regularPriceNum - discountPriceNum).toFixed(2)})</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Low-Stock Alert Level</label>
                <input
                  type="number"
                  min="1"
                  value={productForm.low_stock_threshold}
                  onChange={(e) => setProductForm((f) => ({ ...f, low_stock_threshold: e.target.value }))}
                  placeholder="5"
                  className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Short Description</label>
                <textarea
                  rows={2}
                  value={productForm.description}
                  onChange={(e) => setProductForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Ingredients, size, brand, or flavor details..."
                  className="w-full px-3.5 py-2 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold outline-none focus:bg-white focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5" />
                  Product Photo (JPEG/PNG/WEBP, max 5MB)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProductForm((f) => ({ ...f, image: e.target.files?.[0] || null }))}
                  className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-blue-50 file:text-blue-700 file:font-bold cursor-pointer"
                />
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <label className={`p-3 rounded-2xl border flex items-center gap-3 cursor-pointer transition ${
                  productForm.is_available ? 'bg-emerald-50/70 border-emerald-300' : 'bg-slate-50 border-slate-200'
                }`}>
                  <input
                    type="checkbox"
                    checked={productForm.is_available}
                    onChange={(e) => setProductForm((f) => ({ ...f, is_available: e.target.checked }))}
                    className="w-4 h-4 rounded text-emerald-600 accent-emerald-600 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Available</p>
                    <p className="text-[10px] text-slate-500">Visible for sale</p>
                  </div>
                </label>

                <label className={`p-3 rounded-2xl border flex items-center gap-3 cursor-pointer transition ${
                  productForm.is_featured ? 'bg-indigo-50/70 border-indigo-300' : 'bg-slate-50 border-slate-200'
                }`}>
                  <input
                    type="checkbox"
                    checked={productForm.is_featured}
                    onChange={(e) => setProductForm((f) => ({ ...f, is_featured: e.target.checked }))}
                    className="w-4 h-4 rounded text-indigo-600 accent-indigo-600 cursor-pointer"
                  />
                  <div>
                    <p className="text-xs font-bold text-slate-900">Featured</p>
                    <p className="text-[10px] text-slate-500">Store showcase</p>
                  </div>
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider transition shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {savingProduct ? 'Saving...' : editingProduct ? 'Save Product Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

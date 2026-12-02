import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  User,
  UserPlus,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage, shopCategoryAPI } from '../services/api';
import { FALLBACK_SHOP_CATEGORIES } from '../constants/shopCategories';

export default function ShopkeeperRegisterPage() {
  const [formData, setFormData] = useState({
    shop_name: '',
    category: '',
    location: '',
    description: '',
    full_name: '',
    email: '',
    phone: '',
    password: '',
    confirm_password: '',
  });

  const [categories, setCategories] = useState(FALLBACK_SHOP_CATEGORIES);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');

  const { user, isAuthenticated, isCustomer, registerShopkeeper } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && (isCustomer || user?.role?.toUpperCase() === 'CUSTOMER')) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isCustomer, user, navigate]);

  useEffect(() => {
    let isMounted = true;
    shopCategoryAPI
      .list()
      .then((res) => {
        if (!isMounted) return;
        const list = Array.isArray(res.data) ? res.data : res.data?.results || [];
        if (list && list.length > 0) {
          setCategories(list);
        }
      })
      .catch((err) => {
        console.warn('Using preloaded campus shop categories:', err?.message || err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Auto-derived shop handle
  const derivedHandle = formData.shop_name
    ? formData.shop_name.toLowerCase().replace(/[^a-z0-9]/g, '')
    : '';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
    if (generalError) {
      setGeneralError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setFieldErrors({});

    if (!formData.shop_name.trim()) {
      const msg = 'Please enter your shop name.';
      setFieldErrors({ shop_name: msg });
      setGeneralError(msg);
      toast.error(msg);
      return;
    }
    if (!formData.category) {
      const msg = 'Please select your shop category.';
      setFieldErrors({ category: msg });
      setGeneralError(msg);
      toast.error(msg);
      return;
    }
    if (!formData.location.trim()) {
      const msg = 'Please specify your campus store location (e.g. Uni Mall, Stall 3).';
      setFieldErrors({ location: msg });
      setGeneralError(msg);
      toast.error(msg);
      return;
    }
    if (formData.password !== formData.confirm_password) {
      const msg = 'Passwords do not match.';
      setFieldErrors({ confirm_password: msg });
      setGeneralError(msg);
      toast.error(msg);
      return;
    }
    if (formData.password.length < 6) {
      const msg = 'Password must be at least 6 characters long.';
      setFieldErrors({ password: msg });
      setGeneralError(msg);
      toast.error(msg);
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...formData,
        category_id: formData.category ? Number(formData.category) || formData.category : null,
        username: derivedHandle || undefined,
        department: formData.location, // Syncs with user department for backwards compatibility
      };
      await registerShopkeeper(payload);
      toast.success('Shopkeeper account registered successfully! Welcome to your Shop Dashboard.');
      navigate('/shop-dashboard');
    } catch (err) {
      const data = err?.response?.data;
      if (data && typeof data === 'object') {
        const errors = {};
        Object.keys(data).forEach((k) => {
          errors[k] = Array.isArray(data[k]) ? data[k].join(' ') : String(data[k]);
        });
        setFieldErrors(errors);
      }
      const msg = getErrorMessage(err, 'Shopkeeper registration failed. Please check the form.');
      setGeneralError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#f5faf7] via-emerald-50/40 to-[#f5faf7]">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-emerald-100 shadow-2xl shadow-emerald-950/5 p-7 sm:p-10 space-y-6">
        {/* Top Header & Navigation Switcher */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-700 to-teal-500 border border-emerald-500/30 text-white flex items-center justify-center shadow-lg shadow-emerald-950/20 group-hover:scale-105 transition-transform">
              <Store className="w-5 h-5 text-emerald-50" />
            </div>
            <div className="text-left">
              <span className="font-display font-extrabold text-xl text-slate-900 tracking-tight">
                Campus<span className="text-emerald-600">Cart</span>
              </span>
              <span className="block text-[10px] font-bold text-teal-600 tracking-wider uppercase">
                Seller Hub
              </span>
            </div>
          </Link>

          {/* Segmented Auth Navigation Switcher */}
          <div className="flex items-center p-1 bg-slate-100 rounded-2xl w-full max-w-xs mt-2">
            <Link
              to="/shopkeeper/login"
              className="flex-1 py-2 text-center text-xs font-bold rounded-xl text-slate-600 hover:text-slate-900 transition-colors"
            >
              Shopkeeper Sign In
            </Link>
            <span className="flex-1 py-2 text-center text-xs font-bold rounded-xl bg-white text-slate-900 shadow-xs cursor-default">
              Register Shop
            </span>
          </div>

          <div className="pt-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Register as a Campus Shopkeeper
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
              List your campus canteen, stationery, bakery, or tuck shop to start receiving online pickup orders
            </p>
          </div>
        </div>

        {/* General Error Banner */}
        {generalError && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{generalError}</span>
          </div>
        )}

        {/* Streamlined Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Section 1: Store Information */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
              <Store className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                1. Store Profile & Campus Location
              </h3>
            </div>

            {/* Shop Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Shop Name *
              </label>
              <input
                type="text"
                required
                name="shop_name"
                value={formData.shop_name}
                onChange={handleChange}
                placeholder="e.g. Campus Central Canteen"
                className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border ${
                  fieldErrors.shop_name
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                    : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400`}
              />
              {derivedHandle ? (
                <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Store Handle: <span className="font-mono">@{derivedHandle}</span>
                </p>
              ) : (
                <p className="text-[11px] text-slate-400 mt-1">
                  Public name shown to campus students & shoppers
                </p>
              )}
            </div>

            {/* Category & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Shop Category *
                </label>
                <select
                  required
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border ${
                    fieldErrors.category
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                      : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                  } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800`}
                >
                  <option value="">Select Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                {fieldErrors.category && (
                  <p className="text-xs text-rose-600 font-semibold mt-1">{fieldErrors.category}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Campus Location / Stall *
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Uni Mall, 1st Floor, Stall 3"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50/80 border ${
                      fieldErrors.location
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                        : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                    } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400`}
                  />
                </div>
                {fieldErrors.location ? (
                  <p className="text-xs text-rose-600 font-semibold mt-1">{fieldErrors.location}</p>
                ) : (
                  <p className="text-[10px] text-slate-400 mt-1">Where students pick up their orders</p>
                )}
              </div>
            </div>
          </div>

          {/* Section 2: Merchant Contact Details */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
              <User className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                2. Merchant Contact Details
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Contact Person *
                </label>
                <input
                  type="text"
                  required
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="e.g. Ramesh Gupta"
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50/80 border ${
                    fieldErrors.full_name
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                      : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                  } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Mobile Number *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="tel"
                    required
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+91 98765 43210"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50/80 border ${
                      fieldErrors.phone
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                        : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                    } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Store Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. canteen@campus.edu"
                  className={`w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50/80 border ${
                    fieldErrors.email
                      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                      : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                  } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400`}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Account Security */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-center gap-2 pb-1 border-b border-slate-100">
              <Lock className="w-4 h-4 text-emerald-600" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                3. Merchant Password
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min 6 characters"
                    className={`w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-slate-50/80 border ${
                      fieldErrors.password
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                        : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                    } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Confirm Password *
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    className={`w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-slate-50/80 border ${
                      fieldErrors.confirm_password
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100'
                        : 'border-slate-200 focus:border-slate-800 focus:ring-slate-100'
                    } focus:bg-white focus:ring-4 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer transition-colors"
                    tabIndex={-1}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Submit CTA Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-emerald-950 hover:bg-emerald-800 text-white font-bold text-sm shadow-md shadow-emerald-950/20 inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 hover:shadow-lg active:scale-[0.99] mt-3"
          >
            <UserPlus className="w-4 h-4 text-emerald-400" />
            {loading ? 'Creating Shopkeeper Account...' : 'Register as Campus Shopkeeper'}
          </button>
        </form>

        {/* Footer Link */}
        <div className="pt-2 text-center border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Already registered as a shopkeeper?{' '}
            <Link
              to="/shopkeeper/login"
              className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
            >
              Shopkeeper Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Store,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../services/api';

export default function ShopkeeperLoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user, isAuthenticated, isCustomer, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isAuthenticated && (isCustomer || user?.role?.toUpperCase() === 'CUSTOMER')) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, isCustomer, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);
    try {
      const loggedUser = await login({ username: identifier, password });
      toast.success(`Welcome back, ${loggedUser.full_name || loggedUser.username}!`);

      if (redirectPath) {
        navigate(redirectPath);
      } else if (loggedUser.role === 'SHOP_OWNER') {
        if (loggedUser.shop_approval_status === 'APPROVED') {
          navigate('/shop-dashboard');
        } else {
          navigate('/become-shopkeeper');
        }
      } else if (loggedUser.role === 'ADMIN') {
        navigate('/admin-dashboard');
      } else {
        navigate('/become-shopkeeper');
      }
    } catch (err) {
      const msg = getErrorMessage(err, 'Sign in failed. Check your shopkeeper credentials.');
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#f5faf7] via-emerald-50/40 to-[#f5faf7]">
      <div className="w-full max-w-md bg-white rounded-3xl border border-emerald-100 shadow-2xl shadow-emerald-950/5 p-7 sm:p-9 space-y-6">
        {/* Top Header & Brand Switcher */}
        <div className="flex flex-col items-center text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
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
            <span className="flex-1 py-2 text-center text-xs font-bold rounded-xl bg-white text-slate-900 shadow-xs cursor-default">
              Shopkeeper Sign In
            </span>
            <Link
              to="/shopkeeper/register"
              className="flex-1 py-2 text-center text-xs font-bold rounded-xl text-slate-600 hover:text-slate-900 transition-colors"
            >
              Register Shop
            </Link>
          </div>

          <div className="pt-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Shopkeeper Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Enter your store credentials to manage orders, inventory & counter pickups
            </p>
          </div>
        </div>

        {/* Error Message */}
        {errorMessage && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
              Username or Store Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. campusstore or store@campus.edu"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-slate-800 focus:ring-4 focus:ring-slate-100 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Password
              </label>
              <Link
                to="/forgot-password"
                className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter store manager password"
                className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-50/80 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none text-sm transition-all text-slate-800 placeholder:text-slate-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-1 cursor-pointer transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-emerald-950 hover:bg-emerald-800 text-white font-bold text-sm shadow-md shadow-emerald-950/20 inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 hover:shadow-lg active:scale-[0.99] mt-2"
          >
            <LogIn className="w-4 h-4 text-emerald-400" />
            {loading ? 'Signing in...' : 'Sign In as Shopkeeper'}
          </button>
        </form>

        {/* Footer Link */}
        <div className="pt-2 text-center border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Want to open a campus shop?{' '}
            <Link
              to="/shopkeeper/register"
              className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
            >
              Register as a Shopkeeper
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

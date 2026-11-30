import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Store, LogIn, Eye, EyeOff, Lock, User, Zap } from 'lucide-react';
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
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-slate-50/70">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-3">
          <Link to="/" className="inline-flex items-center gap-2 group">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg shadow-slate-900/25 group-hover:scale-105 transition-transform">
              <Store className="w-6 h-6 text-emerald-400" />
            </div>
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-slate-100 text-[11px] font-bold">
            <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>CampusCart Seller Hub Portal</span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Shopkeeper Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              Manage your store, inventory, live student pickup orders & counter slots
            </p>
          </div>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl p-7 sm:p-8 border border-slate-200/90 shadow-xl shadow-slate-200/40 space-y-5">
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Username or Store Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. lovelybakestudio or store@campus.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none text-sm transition-all text-slate-800"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-semibold hover:underline"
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
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 outline-none text-sm transition-all text-slate-800"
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
              className="w-full py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm shadow-md shadow-slate-900/20 inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 hover:shadow-lg active:scale-[0.99]"
            >
              <LogIn className="w-4 h-4 text-emerald-400" />
              {loading ? 'Signing in...' : 'Sign In as Shopkeeper'}
            </button>
          </form>

          {/* Registration link for shopkeepers */}
          <div className="pt-4 border-t border-slate-100 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Want to open a campus shop?{' '}
              <Link to="/shopkeeper/register" className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline">
                Register as a Shopkeeper
              </Link>
            </p>

            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
              <span className="text-slate-600 font-medium">Looking for student login?</span>
              <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline">
                Student Sign In →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

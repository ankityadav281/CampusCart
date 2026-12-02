import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  HelpCircle,
  LayoutDashboard,
  LogIn,
  LogOut,
  MapPin,
  Menu,
  Package,
  Percent,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Store,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../services/api';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, isShopOwner, isCustomer, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    const isShop = isShopOwner;
    logout();
    setDropdownOpen(false);
    setMobileOpen(false);
    if (isShop) {
      navigate('/become-shopkeeper', { replace: true });
    } else {
      navigate('/');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
      isActive
        ? 'bg-emerald-950 text-white shadow-xs'
        : 'text-slate-600 hover:text-emerald-900 hover:bg-emerald-50'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-emerald-100 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-17 flex items-center justify-between gap-4">
          {/* 1. Left: Logo & Quick Commerce Location Header */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-600/30 group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <span className="font-display font-black text-xl text-slate-900 tracking-tight">
                  Campus<span className="text-emerald-600">Cart</span>
                </span>
                <span className="hidden xl:block text-[10px] font-black text-teal-600 uppercase tracking-wider">
                  ⚡ 10-Min Campus Mart
                </span>
              </div>
            </Link>

            {/* Quick-Commerce Pickup ETA Badge */}
            <div className="hidden lg:flex flex-col border-l border-emerald-100 pl-3">
              <span className="inline-flex items-center gap-1 text-[11px] font-black uppercase tracking-wide bg-emerald-400 text-emerald-950 px-2 py-0.5 rounded-md shadow-2xs w-fit">
                <Zap className="w-3 h-3 fill-emerald-950 text-emerald-950" />
                10-15 Min Pickup
              </span>
              <span className="text-xs font-semibold text-slate-700 mt-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-600 shrink-0" />
                University Campus Central
              </span>
            </div>
          </div>

          {/* 2. Center: Navigation Links (Cleanly Spaced) */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            <NavLink to="/shops" className={navLinkClass}>
              <Store className="w-4 h-4" />
              <span>Shops</span>
            </NavLink>
            <NavLink to="/products" className={navLinkClass}>
              <ShoppingBag className="w-4 h-4" />
              <span>Products</span>
            </NavLink>
            <NavLink
              to="/products?on_sale=true"
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-xs'
                    : 'text-teal-800 bg-teal-50 hover:bg-teal-100 border border-teal-200/80'
                }`
              }
            >
              <Percent className="w-3.5 h-3.5 text-teal-600" />
              <span>Offers</span>
            </NavLink>

            {/* Direct "Become a Shopkeeper" - strictly hidden for authenticated customers */}
            {!isAuthenticated && (
              <NavLink
                to="/become-shopkeeper"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-emerald-800 bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200/80'
                  }`
                }
              >
                <Store className="w-3.5 h-3.5 text-emerald-600" />
                <span>Become a Shopkeeper</span>
              </NavLink>
            )}

            {isAuthenticated && (
              <NavLink to="/my-orders" className={navLinkClass}>
                <Package className="w-4 h-4" />
                <span>My Orders</span>
              </NavLink>
            )}
          </nav>

          {/* 3. Right: Action Buttons (Cart & Account with Matching Heights) */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {isShopOwner && (
              <Link
                to="/shop-dashboard"
                className="h-10 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition-colors"
              >
                <Store className="w-4 h-4" />
                Shop Dashboard
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin-dashboard"
                className="h-10 inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-emerald-950 hover:bg-emerald-800 text-white text-xs font-bold transition-colors"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin
              </Link>
            )}

            <NotificationBell />

            {/* Quick-Commerce Cart Button (Height: h-10) */}
            <Link
              to="/cart"
              className="h-10 inline-flex items-center gap-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-xs active:scale-95 transition-all"
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-4 h-4 text-white" />
              {cart.total_items > 0 ? (
                <span className="flex items-center gap-1.5">
                  <span>{cart.total_items} items</span>
                  <span className="opacity-60">•</span>
                  <span>{formatINR(cart.grand_total)}</span>
                </span>
              ) : (
                <span>My Cart</span>
              )}
            </Link>

            {/* Account / Login Trigger (Height: h-10) */}
            <div className="relative" ref={dropdownRef}>
              {isAuthenticated ? (
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="h-10 flex items-center gap-2 px-3 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-all cursor-pointer shadow-2xs"
                >
                  <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white text-xs font-black flex items-center justify-center">
                    {(user.full_name || user.username).slice(0, 1).toUpperCase()}
                  </div>
                  <span className="text-xs font-bold text-slate-800 max-w-[90px] truncate">
                    {user.full_name?.split(' ')[0] || user.username}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              ) : (
                <button
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="h-10 flex items-center gap-2 px-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-2xs active:scale-95"
                >
                  <User className="w-4 h-4 text-slate-600" />
                  <span>Login</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
                      dropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              )}

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                    {isAuthenticated ? (
                      <>
                        <div className="px-4 py-2.5 border-b border-slate-100 bg-slate-50/60">
                          <p className="text-sm font-bold text-slate-900 truncate">{user.full_name}</p>
                          <p className="text-xs text-slate-500 truncate">{user.email}</p>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase">
                            {user.role.replace('_', ' ')}
                          </span>
                        </div>

                        <div className="py-1">
                          <Link
                            to="/profile"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50/60 hover:text-emerald-700 transition-colors"
                          >
                            <User className="w-4 h-4 text-slate-400" />
                            My Profile
                          </Link>

                          <Link
                            to="/my-orders"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50/60 hover:text-emerald-700 transition-colors"
                          >
                            <Package className="w-4 h-4 text-slate-400" />
                            My Orders & Tracking
                          </Link>

                          {isShopOwner && (
                            <Link
                              to="/shop-dashboard"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors font-semibold"
                            >
                              <LayoutDashboard className="w-4 h-4 text-emerald-600" />
                              Shop Dashboard
                            </Link>
                          )}

                          {isAdmin && (
                            <Link
                              to="/admin-dashboard"
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 transition-colors font-semibold"
                            >
                              <ShieldCheck className="w-4 h-4 text-emerald-600" />
                              Admin Dashboard
                            </Link>
                          )}
                        </div>

                        <div className="border-t border-slate-100 pt-1 mt-1">
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 cursor-pointer font-semibold transition-colors"
                          >
                            <LogOut className="w-4 h-4" />
                            Sign Out
                          </button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                          <span className="text-xs text-slate-600 font-medium">New customer?</span>
                          <Link
                            to="/register"
                            onClick={() => setDropdownOpen(false)}
                            className="text-xs font-bold text-emerald-600 hover:text-emerald-700 hover:underline"
                          >
                            Sign Up
                          </Link>
                        </div>

                        <div className="py-1">
                          <Link
                            to="/become-shopkeeper"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center justify-between px-4 py-2.5 text-sm font-bold text-slate-900 hover:bg-emerald-50 hover:text-emerald-700 transition-colors group"
                          >
                            <div className="flex items-center gap-3">
                              <Store className="w-4 h-4 text-emerald-600" />
                              <span>Become a Shopkeeper</span>
                            </div>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-teal-100 text-teal-800 uppercase">
                              Sell
                            </span>
                          </Link>

                          <Link
                            to="/become-shopkeeper"
                            onClick={() => setDropdownOpen(false)}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-emerald-50/60 hover:text-emerald-700 transition-colors"
                          >
                            <HelpCircle className="w-4 h-4 text-slate-400" />
                            Campus 24x7 Help
                          </Link>
                        </div>

                        <div className="p-3 border-t border-slate-100 bg-slate-50/50">
                          <Link
                            to="/login"
                            onClick={() => setDropdownOpen(false)}
                            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-colors"
                          >
                            <LogIn className="w-3.5 h-3.5" />
                            Sign In to Account
                          </Link>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

          {/* Mobile Actions */}
          <div className="flex md:hidden items-center gap-2">
            <NotificationBell />
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              {cart.total_items > 0 ? <span>{cart.total_items}</span> : <span>0</span>}
            </Link>
            <button
              onClick={() => setMobileOpen((v) => !v)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 shadow-lg">
          <div className="flex flex-col gap-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50">
              Home
            </Link>
            <Link to="/shops" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50">
              Explore Shops
            </Link>
            <Link to="/products" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50">
              Products
            </Link>
            <Link to="/products?on_sale=true" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-teal-700 hover:bg-teal-50">
              Campus Offers & Discounts
            </Link>

            {/* Mobile "Become a Shopkeeper" - strictly hidden for authenticated customers */}
            {!isAuthenticated && (
              <Link
                to="/become-shopkeeper"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl font-bold text-emerald-800 bg-emerald-50/80 border border-emerald-200"
              >
                <div className="flex items-center gap-2">
                  <Store className="w-4 h-4 text-emerald-600" />
                  <span>Become a Shopkeeper</span>
                </div>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-teal-100 text-teal-900 uppercase">
                  Sell
                </span>
              </Link>
            )}

            {isAuthenticated && (
              <>
                <Link to="/my-orders" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50">
                  My Orders
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-slate-700 hover:bg-slate-50">
                  Profile
                </Link>
              </>
            )}
            {isShopOwner && (
              <Link to="/shop-dashboard" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-emerald-700 bg-emerald-50">
                Shop Owner Dashboard
              </Link>
            )}
            {isAdmin && (
              <Link to="/admin-dashboard" onClick={() => setMobileOpen(false)} className="px-3 py-2 rounded-xl font-bold text-white bg-emerald-950">
                Admin Dashboard
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-slate-200">
            {isAuthenticated ? (
              <button
                onClick={handleLogout}
                className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-600 font-bold text-sm cursor-pointer"
              >
                Sign Out ({user.username})
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-xl border border-slate-200 font-bold text-sm text-slate-700"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="py-2.5 text-center rounded-xl bg-emerald-600 hover:bg-emerald-700 font-bold text-sm text-white"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

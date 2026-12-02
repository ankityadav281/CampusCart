import { Link, useNavigate } from 'react-router-dom';
import { ExternalLink, LogOut, Menu, ShoppingBag, Store, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from '../components/NotificationBell';

export default function DashboardLayout({
  title,
  subtitle,
  badgeText,
  tabs,
  activeTab,
  onTabChange,
  headerActions,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [activeTab]);

  const handleLogout = () => {
    const isShop =
      user?.role === 'SHOP_OWNER' ||
      badgeText?.toLowerCase().includes('shop') ||
      badgeText?.toLowerCase().includes('merchant');
    if (isShop) {
      navigate('/become-shopkeeper', { replace: true });
    } else {
      navigate('/', { replace: true });
    }
    logout();
  };

  const isMerchant =
    user?.role === 'SHOP_OWNER' ||
    badgeText?.toLowerCase().includes('shop') ||
    badgeText?.toLowerCase().includes('merchant');

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#04241d] text-slate-100 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-emerald-900/60">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-105 ${
              isMerchant
                ? 'bg-emerald-950 border border-emerald-700/70 text-emerald-300 shadow-emerald-950/40'
                : 'bg-emerald-600 shadow-emerald-600/30'
            }`}
          >
            {isMerchant ? <Store className="w-5 h-5 text-emerald-300" /> : <ShoppingBag className="w-5 h-5" />}
          </div>
          <div>
            <span className="font-display font-extrabold text-lg text-white tracking-tight">
              Campus<span className="text-emerald-400">Cart</span>
            </span>
            <p className="text-[10px] font-bold uppercase tracking-wider text-teal-300">
              {badgeText || (isMerchant ? 'Seller Hub Portal' : 'Admin Portal')}
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                onTabChange(tab.key);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                isActive
                  ? isMerchant
                    ? 'bg-emerald-900/70 text-emerald-300 border border-emerald-700/70 shadow-md shadow-emerald-950/30'
                    : 'bg-emerald-600 text-white shadow-md shadow-emerald-600/25'
                  : 'text-emerald-100/65 hover:bg-emerald-900/40 hover:text-white'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? (isMerchant ? 'text-emerald-300' : 'text-white') : 'text-emerald-200/60'}`} />
                <span>{tab.label}</span>
              </span>
              {tab.badge > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                    isActive
                      ? isMerchant
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-white/20 text-white'
                      : 'bg-teal-500 text-white shadow-xs'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* User Info & Logout Footer */}
      <div className="p-4 border-t border-emerald-900/60 space-y-2">
        <div className="flex items-center gap-2.5 px-2 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-900/60 text-xs">
          <div className="w-7 h-7 rounded-lg bg-emerald-900 border border-emerald-700/70 flex items-center justify-center font-bold text-[11px] text-emerald-300">
            {(user?.full_name || user?.username || 'M').slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-white truncate">{user?.full_name || user?.username}</p>
            <p className="text-[10px] text-emerald-200/60 truncate uppercase tracking-wider font-semibold">
              {user?.role?.replace('_', ' ')}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-300 hover:bg-rose-950/40 hover:text-rose-200 border border-transparent hover:border-rose-900/50 transition-all cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f5faf7] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 bg-[#04241d] text-white shrink-0 sticky top-0 h-screen shadow-xl z-40">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-emerald-950/70 backdrop-blur-xs animate-fade-in" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-68 max-w-full bg-[#04241d] text-white h-full shadow-2xl">
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight truncate">{title}</h1>
              {subtitle && <p className="text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {headerActions}
            <NotificationBell />
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

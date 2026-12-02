import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, Info, MapPin, Minus, Plus, ShieldCheck, ShoppingCart, Sparkles, Store, Trash2, Zap } from 'lucide-react';
import { formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import EmptyState from '../components/EmptyState';

export default function CartPage() {
  const { isAuthenticated } = useAuth();
  const { cart, loading, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingCart}
          title="Sign in to view your Campus Cart"
          description="Add items from multiple university shops into a single cart and check out seamlessly with counter pickup."
          action={
            <Link
              to="/login"
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20"
            >
              Sign In Now
            </Link>
          }
        />
      </div>
    );
  }

  if (loading && cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-pulse space-y-4">
        <div className="h-8 bg-slate-200 rounded w-56" />
        <div className="h-44 bg-slate-200 rounded-3xl" />
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingCart}
          title="Your Campus Cart is empty"
          description="Explore canteen snacks, stationery, bakery, tech accessories & daily campus necessities."
          action={
            <Link
              to="/products"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20"
            >
              Browse Campus Products
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      </div>
    );
  }

  // Calculate total original price to compute savings
  const totalOriginal = cart.items.reduce((acc, item) => {
    const orig = Number(item.price) || Number(item.unit_price) || 0;
    return acc + orig * item.quantity;
  }, 0);
  const totalSavings = Math.max(0, totalOriginal - Number(cart.grand_total));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              My Campus Cart
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {cart.total_items} {cart.total_items === 1 ? 'item' : 'items'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Order across {cart.shop_count} campus {cart.shop_count === 1 ? 'store' : 'stores'} with scheduled counter pickup
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-rose-600 hover:text-rose-700 inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer p-1"
        >
          <Trash2 className="w-4 h-4" />
          Clear Cart
        </button>
      </div>

      {/* Multi-shop order splitting highlight banner */}
      {cart.shop_count > 1 && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-emerald-950 text-xs sm:text-sm">
          <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-extrabold">Smart Multi-Shop Splitting:</span> Your cart contains items from{' '}
            <strong className="text-emerald-700">{cart.shop_count} different stores</strong>. At checkout, CampusCart creates{' '}
            <strong>{cart.shop_count} separate store orders</strong> under one master order group, so each shop prepares and updates your counter pickup independently!
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Shop-Grouped Cart Items */}
        <div className="lg:col-span-8 space-y-5">
          {cart.shop_groups.map((group) => (
            <div key={group.shop_id} className="bg-white rounded-3xl border border-slate-200/90 overflow-hidden shadow-sm">
              <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <Link
                  to={`/shops/${group.shop_id}`}
                  className="font-extrabold text-slate-900 hover:text-emerald-600 inline-flex items-center gap-2 text-sm transition-colors"
                >
                  <Store className="w-4 h-4 text-emerald-600" />
                  {group.shop_name}
                </Link>
                <span className="text-xs text-slate-500 inline-flex items-center gap-1 font-medium">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {group.shop_location || 'Campus Counter'}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {group.items.map((item) => (
                  <div key={item.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
                    <Link
                      to={`/products/${item.product_id}`}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200 group"
                    >
                      {item.product_image_url ? (
                        <img
                          src={item.product_image_url}
                          alt={item.product_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-emerald-500 font-extrabold text-sm">
                          {item.product_name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.product_id}`}
                        className="font-bold text-slate-900 hover:text-emerald-600 text-sm sm:text-base line-clamp-1 transition-colors"
                      >
                        {item.product_name}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-sm font-extrabold text-slate-900">{formatINR(item.unit_price)}</span>
                        {Number(item.price) > Number(item.unit_price) && (
                          <span className="text-xs text-slate-400 line-through">{formatINR(item.price)}</span>
                        )}
                        <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">
                          Campus Price
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                      {/* Quantity Stepper */}
                      <div className="inline-flex items-center border border-slate-200 rounded-xl bg-slate-50 shadow-xs">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="p-2 text-slate-600 hover:text-emerald-600 cursor-pointer active:scale-95 transition-transform"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 font-extrabold text-sm text-slate-900">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock_quantity}
                          className="p-2 text-slate-600 hover:text-emerald-600 disabled:opacity-30 cursor-pointer active:scale-95 transition-transform"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[76px]">
                        <div className="font-extrabold text-slate-900 text-sm sm:text-base">
                          {formatINR(item.subtotal)}
                        </div>
                      </div>

                      <button
                        onClick={() => removeItem(item.id)}
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm">
                <span className="text-slate-500 font-semibold">Store Order Subtotal</span>
                <span className="font-extrabold text-slate-900">{formatINR(group.subtotal)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick-Commerce Bill Breakdown Sidebar */}
        <div className="lg:col-span-4 space-y-4 sticky top-24">
          {/* Green Savings Banner */}
          {totalSavings > 0 ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2.5 shadow-xs">
              <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="text-xs sm:text-sm font-bold">
                🎉 You are saving <span className="text-emerald-700 font-extrabold">{formatINR(totalSavings)}</span> on this campus order!
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-2.5 shadow-xs">
              <Zap className="w-5 h-5 text-emerald-600 shrink-0 fill-emerald-500" />
              <div className="text-xs sm:text-sm font-bold">
                ⚡ Direct University Store Counter Pickup
              </div>
            </div>
          )}

          {/* Bill Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-5">
            <h2 className="text-base font-extrabold text-slate-900 flex items-center justify-between">
              <span>Bill Details</span>
              <span className="text-xs font-semibold text-slate-400">{cart.total_items} items</span>
            </h2>

            <div className="space-y-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Items Subtotal</span>
                <span className="font-bold text-slate-900">{formatINR(cart.grand_total)}</span>
              </div>

              {cart.shop_groups.map((g) => (
                <div key={g.shop_id} className="flex items-center justify-between text-xs text-slate-500 pl-2">
                  <span className="truncate pr-2">• {g.shop_name}</span>
                  <span className="font-semibold text-slate-700 shrink-0">{formatINR(g.subtotal)}</span>
                </div>
              ))}

              <div className="flex items-center justify-between text-slate-600 pt-2 border-t border-slate-100">
                <span className="flex items-center gap-1.5">
                  <span>Campus Pickup & Handling</span>
                  <span className="text-[10px] text-slate-400 line-through">₹15</span>
                </span>
                <span className="font-extrabold text-emerald-600">FREE</span>
              </div>

              <div className="flex items-center justify-between text-slate-600">
                <span>University Facility Tax</span>
                <span className="font-semibold text-slate-900">₹0.00</span>
              </div>
            </div>

            <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
              <div>
                <span className="font-extrabold text-slate-900 text-base">To Pay</span>
                <p className="text-[11px] text-slate-400">Inclusive of all campus discounts</p>
              </div>
              <span className="font-extrabold text-2xl text-emerald-600">{formatINR(cart.grand_total)}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/25 inline-flex items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-xl active:scale-[0.99]"
            >
              <span>Proceed to Pickup Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="pt-2 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Zero cancellation fee before preparation starts</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

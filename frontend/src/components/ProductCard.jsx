import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Star, Store, Zap } from 'lucide-react';
import { formatINR } from '../services/api';
import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { cart, addToCart, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();
  const [loadingAction, setLoadingAction] = useState(false);

  const cartItem = cart?.items?.find((item) => item.product_id === product.id);
  const quantityInCart = cartItem?.quantity || 0;

  const handleAddFirst = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.in_stock || loadingAction) return;
    setLoadingAction(true);
    const res = await addToCart(product.id, 1);
    setLoadingAction(false);
    if (res?.unauthenticated) {
      navigate('/login');
    }
  };

  const handleIncrement = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem || quantityInCart >= product.stock_quantity || loadingAction) return;
    setLoadingAction(true);
    await updateQuantity(cartItem.id, quantityInCart + 1);
    setLoadingAction(false);
  };

  const handleDecrement = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!cartItem || loadingAction) return;
    setLoadingAction(true);
    if (quantityInCart <= 1) {
      await removeItem(cartItem.id);
    } else {
      await updateQuantity(cartItem.id, quantityInCart - 1);
    }
    setLoadingAction(false);
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-emerald-500 shadow-2xs hover:shadow-lg hover:shadow-slate-200/70 transition-all duration-200 flex flex-col overflow-hidden relative">
      {/* Product Image Link */}
      <Link to={`/products/${product.id}`} className="relative aspect-[4/3] bg-slate-50 overflow-hidden block">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-indigo-50 to-blue-50 text-indigo-500 font-bold text-2xl">
            {product.name?.slice(0, 2).toUpperCase()}
          </div>
        )}

        {/* Top-Left Discount Badge - Zomato Punchy Red */}
        {product.discount_percent > 0 && (
          <div className="absolute top-2 left-2">
            <span className="px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider bg-rose-600 text-white shadow-sm">
              {product.discount_percent}% OFF
            </span>
          </div>
        )}

        {/* Top-Right Quick-Commerce 10-Min ETA Badge - Blinkit High Contrast */}
        <div className="absolute top-2 right-2">
          <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[10px] font-black bg-slate-950/90 text-amber-300 shadow-2xs backdrop-blur-xs">
            <Zap className="w-3 h-3 fill-amber-400 text-amber-400" />
            10 MINS
          </span>
        </div>

        {/* Stock Alert Bottom Right if out/low */}
        <div className="absolute bottom-2 right-2">
          {!product.in_stock ? (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
              Out of Stock
            </span>
          ) : product.is_low_stock ? (
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
              Only {product.stock_quantity} left
            </span>
          ) : null}
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1">
        {/* Store Name & Category tag */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-1">
          <Link
            to={`/shops/${product.shop}`}
            className="inline-flex items-center gap-1 truncate font-semibold text-indigo-600 hover:underline"
          >
            <Store className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{product.shop_name}</span>
          </Link>
          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 shrink-0">
            {product.category_name}
          </span>
        </div>

        {/* Product Title */}
        <Link
          to={`/products/${product.id}`}
          className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 hover:text-indigo-600 transition-colors mb-2"
        >
          {product.name}
        </Link>

        {/* Rating Snippet */}
        <div className="flex items-center gap-1 text-xs mb-3">
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200/80 text-amber-800 font-extrabold text-[11px]">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.average_rating > 0 ? product.average_rating.toFixed(1) : 'New'}
          </span>
          {product.review_count > 0 && (
            <span className="text-[11px] text-slate-400">({product.review_count})</span>
          )}
        </div>

        {/* Price & Quick-Commerce Add Stepper */}
        <div className="mt-auto pt-2 flex items-center justify-between gap-2 border-t border-slate-100">
          <div>
            <div className="text-sm sm:text-base font-black text-slate-900 leading-tight">
              {formatINR(product.effective_price)}
            </div>
            {product.discount_percent > 0 && (
              <div className="text-[11px] text-slate-400 line-through">
                {formatINR(product.price)}
              </div>
            )}
          </div>

          {/* Stepper or ADD button */}
          <div>
            {!product.in_stock ? (
              <span className="inline-block px-3 py-1.5 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold cursor-not-allowed">
                Sold Out
              </span>
            ) : quantityInCart > 0 ? (
              /* Quick-Commerce Stepper: [-] QTY [+] */
              <div className="inline-flex items-center bg-emerald-600 text-white rounded-xl shadow-xs overflow-hidden h-8">
                <button
                  type="button"
                  onClick={handleDecrement}
                  disabled={loadingAction}
                  className="px-2.5 h-full hover:bg-emerald-700 flex items-center justify-center transition-colors cursor-pointer active:scale-95 disabled:opacity-50"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 font-black text-xs min-w-[20px] text-center">
                  {quantityInCart}
                </span>
                <button
                  type="button"
                  onClick={handleIncrement}
                  disabled={loadingAction || quantityInCart >= product.stock_quantity}
                  className="px-2.5 h-full hover:bg-emerald-700 flex items-center justify-center transition-colors cursor-pointer active:scale-95 disabled:opacity-40"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              /* Iconic Blinkit / Zepto "ADD" Button */
              <button
                type="button"
                onClick={handleAddFirst}
                disabled={loadingAction}
                className="inline-flex items-center gap-1 px-4 py-1.5 rounded-xl border-2 border-emerald-600 bg-emerald-50/70 hover:bg-emerald-600 text-emerald-700 hover:text-white font-black text-xs uppercase tracking-wider shadow-2xs active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                <span>ADD</span>
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

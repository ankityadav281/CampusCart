import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin, Package, Star, Zap } from 'lucide-react';
import { formatTime12 } from '../services/api';

export default function ShopCard({ shop }) {
  return (
    <div className="group bg-white rounded-3xl border border-slate-200/90 hover:border-emerald-500 shadow-2xs hover:shadow-xl hover:shadow-slate-200/60 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Banner */}
      <div className="relative h-36 bg-gradient-to-r from-[#04241d] via-[#063a2e] to-[#052e2b] overflow-hidden">
        {shop.banner_url ? (
          <img
            src={shop.banner_url}
            alt={shop.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#063a2e] to-[#04241d] text-white font-extrabold text-2xl opacity-60">
            {shop.name}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#04241d]/75 via-[#04241d]/20 to-transparent" />

        {/* Top-Right: Open / Closed Status Pill */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {shop.is_open_now === true ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-600 text-white shadow-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              OPEN NOW
            </span>
          ) : shop.is_open_now === false ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/90 text-slate-300 shadow-xs">
              CLOSED
            </span>
          ) : null}
        </div>

        {/* Top-Left: Category Tag */}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-white/95 text-slate-800 shadow-2xs backdrop-blur-xs">
          {shop.shop_type_name || shop.category_name || (typeof shop.category === 'object' ? shop.category?.name : shop.category)}
        </span>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-1 relative">
        {/* Logo and Rating Row */}
        <div className="-mt-12 mb-3 flex items-end justify-between">
          <div className="w-14 h-14 rounded-2xl border-4 border-white shadow-md overflow-hidden bg-emerald-600 shrink-0">
            {shop.logo_url ? (
              <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white font-black text-lg">
                {shop.name.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-black border border-emerald-200/80">
              <Zap className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
              10-15m
            </span>
            {shop.average_rating > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-50 text-amber-800 text-xs font-black border border-amber-200/80">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {shop.average_rating.toFixed(1)}
              </span>
            )}
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-emerald-600 transition-colors">
          {shop.name}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 mt-1 line-clamp-2 flex-1 leading-relaxed">
          {shop.description}
        </p>

        {/* Metadata Details */}
        <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="truncate font-medium">{shop.location}</span>
          </div>
          {shop.opening_time && shop.closing_time && (
            <div className="flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {formatTime12(shop.opening_time)} – {formatTime12(shop.closing_time)}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Package className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span className="font-semibold text-slate-800">{shop.product_count} items ready to order</span>
          </div>
        </div>

        {/* Quick Commerce Action CTA */}
        <Link
          to={`/shops/${shop.id}`}
          className="mt-4 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-2xl bg-emerald-950 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold transition-colors shadow-2xs group-hover:bg-emerald-600"
        >
          <span>Order From Store</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}

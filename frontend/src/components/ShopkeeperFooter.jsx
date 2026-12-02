import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Store, ShieldCheck, Clock, Percent } from 'lucide-react';

export default function ShopkeeperFooter() {
  return (
    <footer className="bg-[#04241d] text-emerald-100/80 mt-20 border-t border-emerald-900/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1 space-y-3">
            <Link to="/become-shopkeeper" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
                <Store className="w-5 h-5 text-emerald-50" />
              </div>
              <span className="font-display font-extrabold text-xl text-white">
                Campus<span className="text-emerald-400">Cart</span>
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-950/70 text-teal-300 border border-teal-800 uppercase">
                Seller Hub
              </span>
            </Link>
            <p className="text-sm text-emerald-100/60 leading-relaxed">
              Empowering campus merchants, cafeterias, bookstores, and kiosks with digital pre-orders, scheduled slot pickups, and live inventory.
            </p>
          </div>

          {/* Merchant Features */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Merchant Benefits</h4>
            <ul className="space-y-2 text-sm text-emerald-100/65">
              <li className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-emerald-400" />
                <span>0% Commission & Setup Fees</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-teal-300" />
                <span>Scheduled Counter Slot Pickups</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Verified Campus Administration</span>
              </li>
              <li className="pt-1">
                <Link to="/become-shopkeeper#faq" className="text-emerald-400 hover:text-emerald-300 hover:underline">
                  Read Seller Guidelines &rarr;
                </Link>
              </li>
            </ul>
          </div>

          {/* Quick Portals */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Vendor Portals</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/shopkeeper/login" className="hover:text-emerald-300 transition-colors">
                  Shopkeeper Sign In
                </Link>
              </li>
              <li>
                <Link to="/shopkeeper/register" className="hover:text-emerald-300 transition-colors">
                  Register as a Shopkeeper
                </Link>
              </li>
              <li>
                <Link to="/shop-dashboard" className="hover:text-emerald-300 transition-colors">
                  Shop Owner Dashboard
                </Link>
              </li>
              <li>
                <Link to="/shops" className="hover:text-emerald-300 transition-colors">
                  Approved Campus Stores
                </Link>
              </li>
            </ul>
          </div>

          {/* Campus Merchant Helpdesk */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-3">Seller Helpdesk</h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/60">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Campus Commercial Office, Room 104, Admin Complex</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>vendors@campuscart.edu</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>+91 98765 00002 (Vendor Support)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-emerald-900/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/50">
          <div>© {new Date().getFullYear()} CampusCart Seller Hub. University multi-vendor e-commerce platform.</div>
          <div className="flex items-center gap-4">
            <Link to="/" className="text-slate-400 hover:text-white transition-colors">
              CampusCart Marketplace
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

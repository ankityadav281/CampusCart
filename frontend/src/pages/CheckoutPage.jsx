import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  Clock,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Smartphone,
  Store,
  User,
  Zap,
} from 'lucide-react';
import { formatINR, getErrorMessage, orderAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import EmptyState from '../components/EmptyState';

export default function CheckoutPage() {
  const { user } = useAuth();
  const { cart, fetchCart, resetCartLocal } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [slots, setSlots] = useState([]);
  const [pickupSlot, setPickupSlot] = useState('');
  const [shopPickupSlots, setShopPickupSlots] = useState({});
  const [customPerShop, setCustomPerShop] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CASH_ON_PICKUP');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    orderAPI
      .getPickupSlots()
      .then((res) => {
        const list = res.data.slots || [];
        setSlots(list);
        if (list.length > 0) setPickupSlot(list[0]);
      })
      .catch(() => {
        const fallback = ['Today, 12:30 PM - 02:00 PM', 'Today, 04:00 PM - 06:00 PM', 'Tomorrow, 10:00 AM - 12:00 PM'];
        setSlots(fallback);
        setPickupSlot(fallback[0]);
      });
  }, []);

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="No items ready for checkout"
          description="Add items from campus stores to your cart before proceeding to pickup checkout."
          action={
            <Link to="/products" className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md shadow-emerald-600/20">
              Browse Campus Products
            </Link>
          }
        />
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!pickupSlot && !customPerShop) {
      toast.error('Please select a pickup time slot.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        payment_method: paymentMethod,
        pickup_time: pickupSlot,
        notes,
      };
      if (customPerShop) {
        const mapped = {};
        cart.shop_groups.forEach((g) => {
          mapped[String(g.shop_id)] = shopPickupSlots[g.shop_id] || pickupSlot;
        });
        payload.shop_pickup_times = mapped;
      }

      const { data } = await orderAPI.checkout(payload);
      resetCartLocal();
      toast.success(data.message || 'Order placed successfully!');
      navigate('/my-orders', { state: { newOrderGroup: data.order_group } });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Checkout failed. Please check stock availability.'));
      fetchCart();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold mb-2">
            <Zap className="w-3.5 h-3.5 fill-emerald-500 text-emerald-600" />
            <span>Instant Counter Pickup Booking</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Campus Pickup Checkout
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Confirm your pickup window, payment method, and individual shop fulfillments.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200/80 shrink-0">
          <Clock className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-bold text-slate-700">10-15 Min Express Preparation</span>
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Steps */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1. Student / Staff Details */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-4">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
              <User className="w-5 h-5 text-emerald-600" />
              1. Student / Staff Pickup Contact
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs sm:text-sm">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <User className="w-3 h-3" />
                  Full Name
                </div>
                <p className="font-bold text-slate-900 mt-1">{user?.full_name || user?.username}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <Mail className="w-3 h-3" />
                  Email
                </div>
                <p className="font-bold text-slate-900 mt-1 truncate">{user?.email}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <Phone className="w-3 h-3" />
                  Phone Number
                </div>
                <p className="font-bold text-slate-900 mt-1">{user?.phone || 'Not set (update in Profile)'}</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70">
                <div className="flex items-center gap-1.5 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                  <GraduationCap className="w-3 h-3" />
                  Campus ID / Department
                </div>
                <p className="font-bold text-slate-900 mt-1">
                  {user?.student_id || user?.department || 'Verified University Member'}
                </p>
              </div>
            </div>
          </div>

          {/* 2. Pickup Slot Selection */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
                <Clock className="w-5 h-5 text-emerald-600" />
                2. Preferred Counter Pickup Window
              </h2>
              {cart.shop_count > 1 && (
                <label className="inline-flex items-center gap-2 text-xs font-bold text-emerald-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={customPerShop}
                    onChange={(e) => setCustomPerShop(e.target.checked)}
                    className="rounded text-emerald-600 focus:ring-emerald-500 border-slate-300"
                  />
                  <span>Select different slot per shop</span>
                </label>
              )}
            </div>

            {!customPerShop ? (
              <div className="space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Pickup Slot Window
                </label>
                <select
                  required
                  value={pickupSlot}
                  onChange={(e) => setPickupSlot(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none text-xs sm:text-sm font-bold text-slate-800 cursor-pointer"
                >
                  {slots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500">
                  Your order will be prepared and held at the store counter during this window.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.shop_groups.map((g) => (
                  <div key={g.shop_id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                    <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-emerald-600" />
                      {g.shop_name}
                    </p>
                    <select
                      value={shopPickupSlots[g.shop_id] || pickupSlot}
                      onChange={(e) =>
                        setShopPickupSlots((prev) => ({ ...prev, [g.shop_id]: e.target.value }))
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm font-semibold outline-none focus:border-emerald-500 cursor-pointer"
                    >
                      {slots.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Special Instructions / Order Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Less spicy, spiral bind with clear cover, call when ready..."
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100 outline-none text-xs sm:text-sm text-slate-800 transition-all"
              />
            </div>
          </div>

          {/* 3. Payment Method */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm space-y-4">
            <h2 className="font-extrabold text-slate-900 flex items-center gap-2 text-base">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              3. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 select-none ${
                  paymentMethod === 'CASH_ON_PICKUP'
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="CASH_ON_PICKUP"
                  checked={paymentMethod === 'CASH_ON_PICKUP'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 text-emerald-600 accent-emerald-600"
                />
                <div>
                  <div className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-emerald-600" />
                    Cash on Pickup
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Pay in cash directly at each store counter when collecting your order.
                  </p>
                </div>
              </label>

              <label
                className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3 select-none ${
                  paymentMethod === 'UPI'
                    ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  value="UPI"
                  checked={paymentMethod === 'UPI'}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 text-emerald-600 accent-emerald-600"
                />
                <div>
                  <div className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                    <Smartphone className="w-4 h-4 text-emerald-600" />
                    UPI / QR at Counter
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Scan store UPI QR code on Google Pay, PhonePe, or Paytm when collecting.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Multi-Shop Order Breakdown */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-7 shadow-sm sticky top-24 space-y-5">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Order Summary ({cart.shop_count} Store {cart.shop_count === 1 ? 'Order' : 'Orders'})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Each shop below receives an independent order for pickup fulfillment.
            </p>
          </div>

          <div className="space-y-3.5 max-h-96 overflow-y-auto pr-1">
            {cart.shop_groups.map((group, idx) => (
              <div key={group.shop_id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                    Order #{idx + 1}
                  </span>
                  <span className="font-extrabold text-slate-900 text-sm">{formatINR(group.subtotal)}</span>
                </div>
                <div className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5">
                  <Store className="w-4 h-4 text-emerald-600" />
                  {group.shop_name}
                </div>
                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {group.shop_location || 'Campus Counter'}
                </div>
                <div className="border-t border-slate-200 pt-2 space-y-1">
                  {group.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-xs text-slate-700">
                      <span className="truncate pr-2">
                        {item.product_name} × {item.quantity}
                      </span>
                      <span className="font-bold shrink-0">{formatINR(item.subtotal)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
            <div>
              <span className="font-extrabold text-slate-900 text-base">Grand Total</span>
              <p className="text-[11px] text-emerald-700 font-bold">Free Campus Pickup Handling</p>
            </div>
            <span className="text-2xl font-extrabold text-emerald-600">{formatINR(cart.grand_total)}</span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-lg shadow-emerald-600/25 inline-flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60 hover:shadow-xl active:scale-[0.99]"
          >
            <CheckCircle2 className="w-5 h-5 text-white" />
            {submitting ? 'Placing Multi-Shop Order...' : 'Confirm & Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}

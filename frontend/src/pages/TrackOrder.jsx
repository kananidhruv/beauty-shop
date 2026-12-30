import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Search, Truck, Package, CheckCircle2, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { orderService } from '../services/orderService.js';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDateTime, formatINR, capitalize } from '../utils/format.js';
import Loader from '../components/common/Loader.jsx';

export default function TrackOrder() {
  const { orderNumber } = useParams();
  const { user } = useAuth();
  const [number, setNumber] = useState(orderNumber || '');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchOrder = async (num, mail) => {
    setLoading(true);
    setError('');
    try {
      if (user && num) {
        const d = await orderService.getOrderByNumber(num);
        setOrder(d.order);
      } else {
        const d = await orderService.trackOrder({ orderNumber: num, email: mail });
        setOrder(d.order);
      }
    } catch (err) {
      setOrder(null);
      setError(err?.message || 'Unable to find this order');
      toast.error(err?.message || 'Unable to find this order');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderNumber) {
      setNumber(orderNumber);
      // Guests must supply the email used for the order; let them submit the form.
      if (user) fetchOrder(orderNumber, '');
    }
  }, [orderNumber, user?._id]);

  const submit = (e) => {
    e.preventDefault();
    fetchOrder(number.trim().toUpperCase(), email.trim());
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold">Stay In The Loop</span>
        <h1 className="mt-2 font-display text-3xl text-cocoa sm:text-4xl">Track Your Order</h1>
        <p className="mt-2 text-sm text-cocoa-muted">
          Enter your order number to see where your beauty goodies are.
        </p>
      </div>

      <form onSubmit={submit} className="mb-8 rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Order Number *</label>
            <input
              required
              value={number}
              onChange={(e) => setNumber(e.target.value.toUpperCase())}
              placeholder="e.g. BB20261228123456"
              className="w-full rounded-xl border border-blush-100 bg-cream px-4 py-3 text-sm uppercase tracking-wider text-cocoa outline-none focus:border-rosegold"
            />
          </div>
          {!user && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Email Used For Order *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-blush-100 bg-cream px-4 py-3 text-sm text-cocoa outline-none focus:border-rosegold"
              />
            </div>
          )}
        </div>
        <button
          type="submit"
          disabled={loading}
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-cocoa px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60"
        >
          <Search className="h-4 w-4" /> {loading ? 'Looking up...' : 'Track Order'}
        </button>
      </form>

      {loading && <Loader />}
      {error && !loading && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>
      )}

      {order && !loading && (
        <div className="space-y-6 animate-fade-up">
          <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-rosegold">Order {order.orderNumber}</p>
                <h2 className="mt-1 font-display text-2xl text-cocoa">{capitalize(order.orderStatus)}</h2>
                <p className="mt-1 text-xs text-cocoa-muted">Placed on {formatDateTime(order.createdAt)} · Total {formatINR(order.total)}</p>
              </div>
              <span className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                order.paymentStatus === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
              }`}>
                Payment: {capitalize(order.paymentStatus)}
              </span>
            </div>

            <div className="mt-8 space-y-0">
              {(order.trackingEvents || []).map((event, i) => (
                <div key={event._id || i} className="relative flex gap-4 pb-7 last:pb-0">
                  {i < (order.trackingEvents.length - 1) && (
                    <div className="absolute left-[15px] top-8 h-full w-px bg-blush-100" />
                  )}
                  <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blush-100 text-rosegold">
                    {i === 0 ? <CheckCircle2 className="h-4 w-4" /> : <Truck className="h-4 w-4" />}
                  </span>
                  <div className="pt-1">
                    <p className="text-sm font-semibold capitalize text-cocoa">{capitalize(event.status.replace(/-/g, ' '))}</p>
                    {event.note && <p className="mt-0.5 text-xs text-cocoa-light">{event.note}</p>}
                    <p className="mt-1 text-[11px] text-cocoa-muted">{formatDateTime(event.timestamp)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
              <div className="flex items-center gap-2"><Package className="h-4 w-4 text-rosegold" /><h3 className="font-display text-lg text-cocoa">Items</h3></div>
              <div className="mt-4 space-y-3">
                {order.items.map((item) => (
                  <div key={item._id || item.product} className="flex items-center gap-3">
                    <img src={item.image} alt="" className="h-12 w-10 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-cocoa">{item.name}</p>
                      <p className="text-[10px] text-cocoa-muted">Qty {item.quantity} · {formatINR(item.price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-rosegold" /><h3 className="font-display text-lg text-cocoa">Delivery Address</h3></div>
              <p className="mt-4 text-sm font-semibold text-cocoa">{order.shippingAddress?.fullName}</p>
              <p className="mt-1 text-xs leading-relaxed text-cocoa-light">
                {order.shippingAddress?.line1}, {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.pincode}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

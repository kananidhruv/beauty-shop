import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, Truck, MapPin, ArrowRight, Receipt } from 'lucide-react';
import { orderService } from '../services/orderService.js';
import { formatINR, formatDateTime, capitalize } from '../utils/format.js';
import Loader from '../components/common/Loader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

const steps = ['placed', 'processing', 'shipped', 'delivered'];

export default function OrderConfirmation() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderService.getOrderById(id)
      .then((d) => setOrder(d.order))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <Loader full message="Loading your order..." />;
  if (!order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Order not found"
          description="We couldn't find this order. Check your order history or track with your order number."
          actionLabel="My Orders"
          actionTo="/profile?tab=orders"
        />
      </div>
    );
  }

  const currentStep = order.orderStatus === 'cancelled' ? -1 : steps.indexOf(order.orderStatus);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-blush-50 p-8 text-center shadow-card">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" strokeWidth={1.5} />
        <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold">
          Thank You For Shopping With Us
        </p>
        <h1 className="mt-2 font-display text-3xl text-cocoa sm:text-4xl">Your Order is Confirmed!</h1>
        <p className="mt-2 text-sm text-cocoa-muted">
          A confirmation for <strong className="text-cocoa">{order.orderNumber}</strong> has been sent to your email.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            to={`/track/${order.orderNumber}`}
            className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold"
          >
            <Truck className="h-4 w-4" /> Track Order
          </Link>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-full border border-rosegold bg-white px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-rosegold transition hover:bg-rosegold hover:text-white"
          >
            Continue Shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Status timeline */}
      <div className="mb-6 rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
        <h2 className="font-display text-xl text-cocoa">Order Status</h2>
        {order.orderStatus === 'cancelled' ? (
          <p className="mt-3 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            This order has been cancelled.
          </p>
        ) : (
          <div className="mt-6 grid grid-cols-4 gap-2">
            {steps.map((step, i) => (
              <div key={step} className="text-center">
                <div className="relative flex items-center justify-center">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    i <= currentStep ? 'bg-rosegold text-white' : 'bg-blush-50 text-cocoa-muted'
                  }`}>
                    {i < currentStep ? '✓' : i + 1}
                  </div>
                  {i < steps.length - 1 && (
                    <div className={`absolute left-1/2 top-1/2 h-0.5 w-full -translate-y-1/2 ${
                      i < currentStep ? 'bg-rosegold' : 'bg-blush-100'
                    }`} style={{ left: '50%' }} />
                  )}
                </div>
                <p className={`mt-2 text-[11px] font-semibold capitalize ${i <= currentStep ? 'text-cocoa' : 'text-cocoa-muted'}`}>
                  {step}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-rosegold" />
            <h3 className="font-display text-lg text-cocoa">Items</h3>
          </div>
          <div className="mt-4 space-y-3">
            {order.items.map((item) => (
              <div key={item._id || item.product} className="flex items-center gap-3">
                <img src={item.image} alt={item.name} className="h-14 w-12 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-cocoa">{item.name}</p>
                  <p className="text-[10px] uppercase tracking-wider text-rosegold">{item.brand} · Qty {item.quantity}</p>
                </div>
                <span className="text-xs font-semibold text-cocoa">{formatINR(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-2 border-t border-blush-50 pt-4 text-xs">
            <div className="flex justify-between text-cocoa-muted"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount ({order.couponCode})</span><span>− {formatINR(order.discount)}</span></div>}
            <div className="flex justify-between text-cocoa-muted"><span>Delivery</span><span>{order.deliveryCharges ? formatINR(order.deliveryCharges) : 'FREE'}</span></div>
            <div className="flex justify-between border-t border-blush-100 pt-2 text-sm font-bold text-cocoa"><span>Total</span><span>{formatINR(order.total)}</span></div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-rosegold" />
              <h3 className="font-display text-lg text-cocoa">Delivering To</h3>
            </div>
            <p className="mt-3 text-sm font-semibold text-cocoa">{order.shippingAddress.fullName}</p>
            <p className="mt-1 text-xs leading-relaxed text-cocoa-light">
              {order.shippingAddress.line1}
              {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ''},{' '}
              {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}
            </p>
            <p className="mt-2 text-xs text-cocoa-muted">Phone: {order.shippingAddress.phone}</p>
          </div>

          <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-rosegold" />
              <h3 className="font-display text-lg text-cocoa">Payment Details</h3>
            </div>
            <div className="mt-3 space-y-2 text-xs text-cocoa-light">
              <div className="flex justify-between"><span>Order Number</span><span className="font-semibold text-cocoa">{order.orderNumber}</span></div>
              <div className="flex justify-between"><span>Placed On</span><span>{formatDateTime(order.createdAt)}</span></div>
              <div className="flex justify-between"><span>Method</span><span className="capitalize">{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Razorpay'}</span></div>
              <div className="flex justify-between">
                <span>Payment Status</span>
                <span className={`font-semibold capitalize ${order.paymentStatus === 'paid' ? 'text-emerald-700' : 'text-amber-700'}`}>
                  {capitalize(order.paymentStatus)}
                </span>
              </div>
              {order.paymentInfo?.razorpayPaymentId && (
                <div className="flex justify-between"><span>Transaction ID</span><span className="break-all text-[10px]">{order.paymentInfo.razorpayPaymentId}</span></div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

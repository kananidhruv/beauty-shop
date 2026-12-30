import { Link } from 'react-router-dom';
import { ArrowRight, Truck, Gift } from 'lucide-react';
import { formatINR } from '../../utils/format.js';

export default function OrderSummary({
  cart,
  shippingConfig = { freeDeliveryThreshold: 999, deliveryCharge: 79 },
  checkout = false,
  actionLabel = 'Proceed to Checkout',
  actionTo = '',
  onAction,
  actionDisabled = false,
}) {
  const threshold = shippingConfig.freeDeliveryThreshold ?? 999;
  const remaining = Math.max(0, threshold - cart.subtotal);
  const progress = Math.min(100, (cart.subtotal / threshold) * 100);

  return (
    <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
      <h3 className="font-display text-xl text-cocoa">Order Summary</h3>

      {!checkout && remaining > 0 && (
        <div className="mt-4 rounded-xl bg-blush-50/70 p-3">
          <p className="flex items-center gap-2 text-[11px] text-cocoa-light">
            <Truck className="h-3.5 w-3.5 text-rosegold" />
            Add <strong className="text-cocoa">{formatINR(remaining)}</strong> more for FREE delivery
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-blush-100">
            <div className="h-full rounded-full bg-rosegold transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}
      {!checkout && remaining === 0 && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-[11px] font-medium text-emerald-700">
          <Gift className="h-3.5 w-3.5" /> Yay! You've unlocked FREE delivery
        </p>
      )}

      <div className="mt-5 space-y-3 border-t border-blush-50 pt-5 text-sm">
        <div className="flex justify-between text-cocoa-light">
          <span>Subtotal ({cart.itemCount} items)</span>
          <span className="font-medium text-cocoa">{formatINR(cart.subtotal)}</span>
        </div>
        {cart.discount > 0 && (
          <div className="flex justify-between text-emerald-700">
            <span>Coupon Discount {cart.couponCode ? `(${cart.couponCode})` : ''}</span>
            <span className="font-semibold">− {formatINR(cart.discount)}</span>
          </div>
        )}
        <div className="flex justify-between text-cocoa-light">
          <span>Delivery Charges</span>
          <span className={cart.deliveryCharges === 0 ? 'font-semibold text-emerald-700' : 'font-medium text-cocoa'}>
            {cart.deliveryCharges === 0 ? 'FREE' : formatINR(cart.deliveryCharges)}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-blush-100 pt-4">
        <span className="font-display text-lg text-cocoa">Total</span>
        <span className="font-display text-2xl font-semibold text-cocoa">{formatINR(cart.total)}</span>
      </div>
      <p className="mt-1 text-right text-[10px] text-cocoa-muted">Inclusive of all taxes</p>

      {actionTo && !onAction && (
        <Link
          to={actionTo}
          onClick={actionDisabled ? (e) => e.preventDefault() : undefined}
          className={`mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition ${
            actionDisabled ? 'cursor-not-allowed bg-blush-300' : 'bg-cocoa hover:bg-rosegold shadow-glow'
          }`}
        >
          {actionLabel} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          disabled={actionDisabled}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60"
        >
          {actionLabel} <ArrowRight className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

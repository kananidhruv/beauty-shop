import { useEffect, useState } from 'react';
import { TicketPercent, Check, X, Tag } from 'lucide-react';
import toast from 'react-hot-toast';
import { catalogService } from '../../services/catalogService.js';
import { formatINR } from '../../utils/format.js';

export default function CouponBox({ cart, onApply, busy }) {
  const [code, setCode] = useState('');
  const [coupons, setCoupons] = useState([]);

  useEffect(() => {
    catalogService.getPublicCoupons()
      .then((d) => setCoupons(d.coupons || []))
      .catch(() => {});
  }, []);

  const handleApply = async (e, value = code) => {
    e?.preventDefault();
    if (!value.trim()) return;
    try {
      await onApply(value.trim().toUpperCase());
      setCode('');
    } catch (err) {
      toast.error(err?.message || 'Invalid coupon');
    }
  };

  return (
    <div className="rounded-2xl border border-blush-100 bg-white p-5 shadow-card">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-cocoa">
        <TicketPercent className="h-4 w-4 text-rosegold" /> Apply Coupon
      </div>

      {cart.couponCode ? (
        <div className="mt-4 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 text-emerald-600" />
            <div>
              <p className="text-xs font-bold text-emerald-800">{cart.couponCode} applied</p>
              <p className="text-[11px] text-emerald-700">You saved {formatINR(cart.discount)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onApply('')}
            disabled={busy}
            aria-label="Remove coupon"
            className="text-emerald-700 hover:text-red-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <form onSubmit={handleApply} className="mt-4 flex gap-2">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Enter coupon code"
            className="flex-1 rounded-xl border border-blush-100 bg-cream px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-cocoa outline-none focus:border-rosegold"
          />
          <button
            type="submit"
            disabled={busy || !code.trim()}
            className="rounded-xl bg-cocoa px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-white transition hover:bg-rosegold disabled:opacity-50"
          >
            Apply
          </button>
        </form>
      )}

      {coupons.length > 0 && (
        <div className="mt-4 border-t border-blush-50 pt-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-cocoa-muted">
            Available Offers
          </p>
          <div className="space-y-2">
            {coupons.slice(0, 3).map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={(e) => handleApply(e, c.code)}
                disabled={busy || Boolean(cart.couponCode)}
                className="flex w-full items-center gap-3 rounded-xl border border-dashed border-rosegold/35 bg-blush-50/40 px-3 py-2 text-left transition hover:border-rosegold hover:bg-blush-50 disabled:opacity-60"
              >
                <Tag className="h-3.5 w-3.5 shrink-0 text-rosegold" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-bold tracking-wider text-cocoa">{c.code}</p>
                  <p className="truncate text-[10px] text-cocoa-muted">{c.description}</p>
                </div>
                <span className="text-[10px] font-semibold text-rosegold">Apply</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

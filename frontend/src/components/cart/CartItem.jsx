import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatINR } from '../../utils/format.js';

export default function CartItem({ item, onUpdate, onRemove, onMoveToWishlist, busy }) {
  return (
    <div className="flex gap-4 border-b border-blush-100 py-5 first:pt-0 last:border-b-0 last:pb-0">
      <Link to={`/product/${item.slug}`} className="h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-blush-50">
        <img src={item.image} alt={item.name} className="h-full w-full object-cover transition hover:scale-105" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rosegold">{item.brand}</p>
            <Link
              to={`/product/${item.slug}`}
              className="mt-0.5 block font-display text-base font-medium text-cocoa hover:text-rosegold"
            >
              {item.name}
            </Link>
          </div>
          <button
            type="button"
            onClick={() => onRemove(item.product)}
            disabled={busy}
            aria-label="Remove item"
            className="text-cocoa-muted transition hover:text-red-500"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-bold text-cocoa">{formatINR(item.price)}</span>
          {item.originalPrice > item.price && (
            <span className="text-xs text-cocoa-muted line-through">{formatINR(item.originalPrice)}</span>
          )}
          {item.discountPercentage > 0 && (
            <span className="text-[10px] font-semibold text-rosegold">{item.discountPercentage}% off</span>
          )}
        </div>

        {item.quantity > item.stock && (
          <p className="mt-1 text-[11px] font-medium text-amber-700">
            Only {item.stock} available — please reduce quantity
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <div className="flex items-center rounded-full border border-blush-200 bg-white">
            <button
              type="button"
              onClick={() => onUpdate(item.product, item.quantity - 1)}
              disabled={busy}
              aria-label="Decrease quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-50"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-7 text-center text-xs font-semibold">{item.quantity}</span>
            <button
              type="button"
              onClick={() => {
                if (item.quantity >= item.stock) {
                  toast.error(`Only ${item.stock} in stock`);
                  return;
                }
                onUpdate(item.product, item.quantity + 1);
              }}
              disabled={busy}
              aria-label="Increase quantity"
              className="flex h-8 w-8 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-50"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onMoveToWishlist(item.product)}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-cocoa-muted transition hover:text-rosegold"
            >
              <Heart className="h-3.5 w-3.5" /> Save for later
            </button>
            <span className="text-sm font-bold text-cocoa">{formatINR(item.price * item.quantity)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

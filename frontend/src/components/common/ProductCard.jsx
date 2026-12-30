import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, ShoppingBag, Eye, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { formatINR, discountPercent, cn } from '../../utils/format.js';
import Rating from './Rating.jsx';
import { Spinner } from './Loader.jsx';

export default function ProductCard({ product, className = '' }) {
  const { addItem } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [wishing, setWishing] = useState(false);

  const discount = product.discountPercentage ?? discountPercent(product.price, product.originalPrice);
  const liked = isWishlisted(product._id);
  const outOfStock = product.stock <= 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return toast.error('Currently out of stock');
    setAdding(true);
    try {
      await addItem(product, 1);
    } catch (err) {
      toast.error(err?.message || 'Unable to add to bag');
    } finally {
      setAdding(false);
    }
  };

  const handleBuy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return toast.error('Currently out of stock');
    try {
      await addItem(product, 1);
      navigate('/checkout');
    } catch (err) {
      toast.error(err?.message || 'Unable to proceed');
    }
  };

  const handleWish = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setWishing(true);
    try {
      await toggle(product._id);
    } catch (err) {
      toast.error(err?.message || 'Unable to update wishlist');
    } finally {
      setWishing(false);
    }
  };

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl border border-blush-100/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft',
        className
      )}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-blush-50">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-cocoa shadow-sm">
              {discount}% OFF
            </span>
          )}
          {product.isNewArrival && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-cocoa shadow-sm">
              New
            </span>
          )}
          {product.isBestSeller && !product.isNewArrival && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-rosegold shadow-sm">
              Bestseller
            </span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-cocoa px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">
              Sold Out
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleWish}
          disabled={wishing}
          aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-cocoa shadow-sm backdrop-blur transition hover:scale-110 hover:text-rosegold"
        >
          <Heart className={cn('h-4 w-4', liked && 'fill-gold text-gold')} />
        </button>

        <div className="absolute inset-x-3 bottom-3 flex translate-y-3 gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-sm:translate-y-0 max-sm:opacity-100">
          <button
            type="button"
            onClick={handleAdd}
            disabled={adding || outOfStock}
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-cocoa/95 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white shadow-glow backdrop-blur transition hover:bg-rosegold disabled:cursor-not-allowed disabled:opacity-60"
          >
            {adding ? <Spinner size="sm" /> : <ShoppingBag className="h-3.5 w-3.5" />}
            {outOfStock ? 'Sold Out' : 'Add to Bag'}
          </button>
          <Link
            to={`/product/${product.slug}`}
            aria-label="Quick view"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-cocoa shadow-sm transition hover:bg-rosegold hover:text-white"
          >
            <Eye className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rosegold">
            {product.brand}
          </span>
          <Rating value={product.rating} count={product.numReviews} />
        </div>

        <Link to={`/product/${product.slug}`} className="mt-1.5 block">
          <h3 className="line-clamp-2 font-display text-base font-medium leading-snug text-cocoa transition group-hover:text-rosegold">
            {product.name}
          </h3>
        </Link>

        {product.shortDescription && (
          <p className="mt-1 line-clamp-1 text-xs text-cocoa-muted">{product.shortDescription}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold text-cocoa">{formatINR(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-cocoa-muted line-through">{formatINR(product.originalPrice)}</span>
            )}
          </div>
          {isAuthenticated && (
            <button
              type="button"
              onClick={handleBuy}
              disabled={outOfStock}
              className="hidden items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-rosegold transition hover:text-cocoa sm:inline-flex"
            >
              Buy <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

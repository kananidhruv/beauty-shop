import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import CartItem from '../components/cart/CartItem.jsx';
import CouponBox from '../components/cart/CouponBox.jsx';
import OrderSummary from '../components/cart/OrderSummary.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Loader from '../components/common/Loader.jsx';
import ProductCard from '../components/common/ProductCard.jsx';
import { catalogService } from '../services/catalogService.js';

export default function Cart() {
  const { cart, loading, shippingConfig, updateQuantity, removeItem, clearCart, applyCoupon } = useCart();
  const { toggle } = useWishlist();
  const [busy, setBusy] = useState(false);
  const [recommended, setRecommended] = useState([]);

  useEffect(() => {
    catalogService.getProducts({ bestSeller: 'true', limit: 4 })
      .then((d) => setRecommended(d.products))
      .catch(() => {});
  }, []);

  const handleUpdate = async (id, qty) => {
    setBusy(true);
    try {
      await updateQuantity(id, qty);
    } catch (err) {
      toast.error(err?.message || 'Unable to update quantity');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (id) => {
    setBusy(true);
    try {
      await removeItem(id);
      toast.success('Removed from bag');
    } catch (err) {
      toast.error(err?.message || 'Unable to remove item');
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (id) => {
    try {
      await toggle(id);
      await removeItem(id);
      toast.success('Moved to wishlist');
    } catch (err) {
      toast.error(err?.message || 'Unable to move item');
    }
  };

  const handleApplyCoupon = (code) => applyCoupon(code);
  const handleClear = async () => {
    try {
      await clearCart();
      toast.success('Bag cleared');
    } catch (err) {
      toast.error(err?.message || 'Unable to clear bag');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-rosegold">Your Selection</span>
          <h1 className="mt-1 font-display text-3xl text-cocoa sm:text-4xl">Shopping Bag</h1>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-cocoa-muted transition hover:text-red-500"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Bag
          </button>
        )}
      </div>

      {loading ? (
        <Loader full />
      ) : cart.items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your bag is waiting for a little glow"
          description="Explore our curated collection of clean beauty favourites and treat yourself."
          actionLabel="Start Shopping"
          actionTo="/shop"
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="rounded-2xl border border-blush-100 bg-white px-5 py-2 shadow-card sm:px-6">
              <div className="flex items-center justify-between border-b border-blush-50 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-muted">
                <span>Product</span>
                <span className="hidden sm:inline">Quantity &amp; Price</span>
              </div>
              {cart.items.map((item) => (
                <CartItem
                  key={item.product}
                  item={item}
                  busy={busy}
                  onUpdate={handleUpdate}
                  onRemove={handleRemove}
                  onMoveToWishlist={handleMove}
                />
              ))}
            </div>

            <Link
              to="/shop"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-cocoa transition hover:text-rosegold"
            >
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </Link>

            <CouponBox cart={cart} onApply={handleApplyCoupon} busy={busy} />
          </div>

          <div className="lg:sticky lg:top-28 lg:self-start">
            <OrderSummary cart={cart} shippingConfig={shippingConfig} actionTo="/checkout" />
          </div>
        </div>
      )}

      {recommended.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rosegold">Pair It With</span>
              <h2 className="mt-1 font-display text-2xl text-cocoa sm:text-3xl">You Might Also Love</h2>
            </div>
            <Link to="/shop" className="text-xs font-semibold uppercase tracking-wider text-rosegold hover:underline">
              Shop All
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
            {recommended.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}

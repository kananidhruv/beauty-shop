import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext.jsx';
import ProductCard from '../components/common/ProductCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Loader from '../components/common/Loader.jsx';

export default function Wishlist() {
  const { products, loading } = useWishlist();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-rosegold">Your Favourites</span>
        <h1 className="mt-1 font-display text-3xl text-cocoa sm:text-4xl">My Wishlist</h1>
        <p className="mt-2 text-sm text-cocoa-muted">
          {products.length} {products.length === 1 ? 'product' : 'products'} saved for your next beauty moment.
        </p>
      </div>

      {loading ? (
        <Loader full />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favourites yet"
          description="Tap the heart on any product to save it here for later."
          actionLabel="Explore Products"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}

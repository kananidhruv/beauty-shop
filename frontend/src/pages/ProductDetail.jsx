import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag, Heart, Zap, Minus, Plus, Truck, ShieldCheck, RotateCcw,
  Check, ChevronRight, Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { catalogService } from '../services/catalogService.js';
import { useCart } from '../context/CartContext.jsx';
import { useWishlist } from '../context/WishlistContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatINR, discountPercent } from '../utils/format.js';
import ProductGallery from '../components/product/ProductGallery.jsx';
import ProductReviews from '../components/product/ProductReviews.jsx';
import ProductCard from '../components/common/ProductCard.jsx';
import Rating from '../components/common/Rating.jsx';
import Loader from '../components/common/Loader.jsx';
import SectionHeader from '../components/common/SectionHeader.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isWishlisted, toggle } = useWishlist();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState('description');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await catalogService.getProductBySlug(slug);
      setProduct(d.product);
      setReviews(d.reviews || []);
      setRelated(d.related || []);
      setQuantity(1);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <Loader full message="Loading product details..." />;
  if (!product) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20">
        <EmptyState
          title="Product not found"
          description="This beauty essential may have moved or sold out."
          actionLabel="Back to Shop"
          actionTo="/shop"
        />
      </div>
    );
  }

  const discount = product.discountPercentage ?? discountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;
  const liked = isWishlisted(product._id);
  const reviewCount = reviews.length;
  const avgRating = reviewCount
    ? Math.round((reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / reviewCount) * 10) / 10
    : (product.rating || 0);

  const handleAdd = async (buyNow = false) => {
    if (outOfStock) return toast.error('This product is currently out of stock');
    setBusy(true);
    try {
      await addItem(product, quantity);
      if (buyNow) navigate(isAuthenticated ? '/checkout' : '/login?redirect=/checkout');
    } catch (err) {
      toast.error(err?.message || 'Unable to add to bag');
    } finally {
      setBusy(false);
    }
  };

  const handleWish = async () => {
    try {
      await toggle(product._id);
    } catch (err) {
      toast.error(err?.message || 'Unable to update wishlist');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-cocoa-muted" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-rosegold">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/shop" className="hover:text-rosegold">Shop</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {product.category && (
          <>
            <Link to={`/shop?category=${product.category.slug}`} className="hover:text-rosegold">
              {product.category.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="font-medium text-cocoa">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        <ProductGallery images={product.images} name={product.name} />

        <div className="animate-fade-up">
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-rosegold">
              {product.brand}
            </span>
            {product.isBestSeller && (
              <span className="rounded-full bg-blush-100 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rosegold">
                Bestseller
              </span>
            )}
          </div>

          <h1 className="mt-2 font-display text-3xl leading-tight text-cocoa sm:text-4xl lg:text-[42px]">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <Rating value={avgRating} count={reviewCount} size="md" showValue />
            <button
              type="button"
              onClick={() => setTab('reviews')}
              className="text-xs font-medium text-rosegold hover:underline"
            >
              Read Reviews
            </button>
            <span className="text-xs text-cocoa-muted">SKU: {product.sku || '—'}</span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-cocoa-light">{product.shortDescription}</p>

          <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-blush-100 py-5">
            <span className="font-display text-3xl font-semibold text-cocoa">{formatINR(product.price)}</span>
            {product.originalPrice > product.price && (
              <span className="text-base text-cocoa-muted line-through">{formatINR(product.originalPrice)}</span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-rosegold px-3 py-1 text-xs font-semibold text-white">
                Save {discount}%
              </span>
            )}
            <span className="ml-auto text-xs text-cocoa-muted">Inclusive of all taxes</span>
          </div>

          <div className="mt-5 flex items-center gap-2 text-sm">
            <span className={`h-2 w-2 rounded-full ${outOfStock ? 'bg-red-500' : product.stock <= 10 ? 'bg-amber-500' : 'bg-emerald-500'}`} />
            {outOfStock ? (
              <span className="font-medium text-red-600">Out of stock</span>
            ) : product.stock <= 10 ? (
              <span className="font-medium text-amber-700">Hurry! Only {product.stock} left in stock</span>
            ) : (
              <span className="font-medium text-emerald-700">In stock — ready to ship</span>
            )}
          </div>

          {/* Quantity & CTAs */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-blush-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-11 w-11 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-50 disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-9 text-center text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                disabled={quantity >= product.stock}
                aria-label="Increase quantity"
                className="flex h-11 w-11 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-50 disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleAdd(false)}
              disabled={busy || outOfStock}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-cocoa px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white shadow-soft transition hover:bg-rosegold disabled:opacity-50"
            >
              <ShoppingBag className="h-4 w-4" /> {busy ? 'Adding...' : 'Add to Cart'}
            </button>

            <button
              type="button"
              onClick={() => handleAdd(true)}
              disabled={busy || outOfStock}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-rosegold bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-rosegold transition hover:bg-rosegold hover:text-white disabled:opacity-50"
            >
              <Zap className="h-4 w-4" /> Buy Now
            </button>

            <button
              type="button"
              onClick={handleWish}
              aria-label={liked ? 'Remove from wishlist' : 'Add to wishlist'}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-blush-200 bg-white text-cocoa transition hover:border-rosegold hover:text-rosegold"
            >
              <Heart className={`h-5 w-5 ${liked ? 'fill-gold text-gold' : ''}`} />
            </button>
          </div>

          {/* Benefits */}
          <div className="mt-7 grid gap-3 rounded-2xl border border-blush-100 bg-white/80 p-4 text-xs text-cocoa-light sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-rosegold" /> Free delivery above ₹999
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-rosegold" /> 100% authentic
            </div>
            <div className="flex items-center gap-2">
              <RotateCcw className="h-4 w-4 shrink-0 text-rosegold" /> Easy 7-day returns
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-2xl bg-blush-50/80 px-4 py-3 text-xs text-cocoa-light">
            <Sparkles className="h-4 w-4 shrink-0 text-rosegold" />
            Use <strong className="text-cocoa">BLISS10</strong> for 10% off or <strong className="text-cocoa">GLOW20</strong> for 20% off above ₹1,499
          </div>
        </div>
      </div>

      {/* Tabs */}
      <section className="mt-16">
        <div className="flex gap-6 border-b border-blush-100">
          {[
            ['description', 'Description'],
            ['details', 'Ingredients & How To Use'],
            ['reviews', `Reviews (${reviews.length})`],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`relative pb-3 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                tab === key ? 'text-rosegold' : 'text-cocoa-muted hover:text-cocoa'
              }`}
            >
              {label}
              {tab === key && <span className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-rosegold" />}
            </button>
          ))}
        </div>

        <div className="pt-8">
          {tab === 'description' && (
            <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-cocoa-light">
              <p>{product.description}</p>
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {product.tags.map((t) => (
                    <span key={t} className="inline-flex items-center gap-1 rounded-full bg-blush-50 px-3 py-1 text-xs text-rosegold">
                      <Check className="h-3 w-3" /> {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
          {tab === 'details' && (
            <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
              <div className="rounded-2xl border border-blush-100 bg-white p-6">
                <h4 className="font-display text-lg text-cocoa">Key Ingredients</h4>
                <p className="mt-2 text-sm leading-relaxed text-cocoa-light">
                  {product.ingredients || 'Carefully selected clean, skin-friendly ingredients.'}
                </p>
              </div>
              <div className="rounded-2xl border border-blush-100 bg-white p-6">
                <h4 className="font-display text-lg text-cocoa">How To Use</h4>
                <p className="mt-2 text-sm leading-relaxed text-cocoa-light">
                  {product.howToUse || 'Apply as part of your daily beauty ritual.'}
                </p>
              </div>
            </div>
          )}
          {tab === 'reviews' && (
            <ProductReviews product={product} reviews={reviews} onRefresh={load} />
          )}
        </div>
      </section>

      {/* Related products */}
      {related.length > 0 && (
        <section className="mt-16">
          <SectionHeader
            eyebrow="You May Also Love"
            title="Complete Your Ritual"
            linkTo={`/shop?category=${product.category?.slug || ''}`}
          />
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}

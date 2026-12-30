import { useState } from 'react';
import { Star, BadgeCheck, Trash2, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { catalogService } from '../../services/catalogService.js';
import { formatDate } from '../../utils/format.js';
import Rating from '../common/Rating.jsx';
import { Spinner } from '../common/Loader.jsx';

export default function ProductReviews({ product, reviews, onRefresh }) {
  const { user, isAuthenticated } = useAuth();
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const myReview = reviews.find((r) => user && String(r.user?._id || r.user) === String(user._id));

  const submit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await catalogService.createReview({
        productId: product._id,
        rating,
        title: title.trim(),
        comment: comment.trim(),
      });
      toast.success('Thank you for sharing your review!');
      setTitle('');
      setComment('');
      setRating(5);
      onRefresh?.();
    } catch (err) {
      toast.error(err?.message || 'Unable to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    try {
      await catalogService.deleteReview(id);
      toast.success('Review deleted');
      onRefresh?.();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete review');
    }
  };

  const avg = product.rating || 0;
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      {/* Summary + form */}
      <div className="space-y-6">
        <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-rosegold">Customer Ratings</p>
          <div className="mt-3 flex items-end gap-3">
            <span className="font-display text-5xl text-cocoa">{avg.toFixed(1)}</span>
            <div className="pb-1">
              <Rating value={avg} size="md" />
              <p className="mt-1 text-xs text-cocoa-muted">Based on {product.numReviews || reviews.length} reviews</p>
            </div>
          </div>
          <div className="mt-5 space-y-2">
            {distribution.map(({ star, count }) => (
              <div key={star} className="flex items-center gap-2 text-xs text-cocoa-muted">
                <span className="w-8">{star} ★</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blush-50">
                  <div
                    className="h-full rounded-full bg-rosegold"
                    style={{ width: `${reviews.length ? (count / reviews.length) * 100 : 0}%` }}
                  />
                </div>
                <span className="w-5 text-right">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
          <h4 className="font-display text-xl text-cocoa">Write a Review</h4>
          {!isAuthenticated ? (
            <p className="mt-3 text-sm text-cocoa-muted">
              Please <a href="/login" className="font-semibold text-rosegold hover:underline">log in</a> to share your experience.
            </p>
          ) : (
            <form onSubmit={submit} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-cocoa">Your Rating</label>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onMouseEnter={() => setHover(n)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => setRating(n)}
                      aria-label={`Rate ${n} stars`}
                    >
                      <Star
                        className={`h-6 w-6 transition ${
                          n <= (hover || rating) ? 'fill-gold text-gold' : 'fill-blush-100 text-blush-200'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Review headline (optional)"
                maxLength={120}
                className="w-full rounded-xl border border-blush-100 bg-cream px-4 py-2.5 text-sm outline-none focus:border-rosegold"
              />
              <textarea
                required
                minLength={5}
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Tell us what you loved about this product..."
                className="w-full rounded-xl border border-blush-100 bg-cream px-4 py-2.5 text-sm outline-none focus:border-rosegold"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-cocoa py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60"
              >
                {submitting ? <Spinner size="sm" /> : <Send className="h-3.5 w-3.5" />}
                {myReview ? 'Update Review' : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Review list */}
      <div className="space-y-4 lg:col-span-2">
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-blush-100 bg-white p-10 text-center text-sm text-cocoa-muted">
            No reviews yet. Be the first to share your thoughts!
          </div>
        ) : (
          reviews.map((r) => {
            const canDelete = user && String(r.user?._id || r.user) === String(user._id);
            return (
              <article key={r._id} className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-100 font-display text-sm text-rosegold">
                      {r.user?.name?.charAt(0) || 'B'}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-cocoa">{r.user?.name || 'Beauty Lover'}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2">
                        <Rating value={r.rating} />
                        {r.isVerifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                            <BadgeCheck className="h-3 w-3" /> Verified Purchase
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[11px] text-cocoa-muted">{formatDate(r.createdAt)}</span>
                    {(canDelete || user?.role === 'admin') && (
                      <button
                        type="button"
                        onClick={() => remove(r._id)}
                        aria-label="Delete review"
                        className="text-cocoa-muted transition hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
                {r.title && <h5 className="mt-4 font-display text-lg text-cocoa">{r.title}</h5>}
                <p className="mt-1.5 text-sm leading-relaxed text-cocoa-light">{r.comment}</p>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}

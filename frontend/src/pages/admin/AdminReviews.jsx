import { useCallback, useEffect, useState } from 'react';
import { Check, X, Trash2, MessageSquare, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import { formatDate } from '../../utils/format.js';
import Rating from '../../components/common/Rating.jsx';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Loader from '../../components/common/Loader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [approved, setApproved] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminService.getReviews({
        approved: approved === 'all' ? undefined : approved,
        search: search || undefined,
        page,
        limit: 15,
      });
      setReviews(d.reviews);
      setPagination(d.pagination);
    } catch (err) {
      toast.error(err?.message || 'Unable to load reviews');
    } finally {
      setLoading(false);
    }
  }, [approved, search, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const toggleApproval = async (r) => {
    try {
      const d = await adminService.updateReviewApproval(r._id, !r.isApproved);
      toast.success(d.message || 'Review updated');
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to update review');
    }
  };

  const remove = async (r) => {
    if (!window.confirm('Delete this review permanently?')) return;
    try {
      await adminService.deleteReview(r._id);
      toast.success('Review deleted');
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete review');
    }
  };

  return (
    <div>
      <PageHeader title="Reviews" subtitle="Moderate customer feedback and product ratings." />

      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-blush-100 bg-white p-4 shadow-card">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl bg-cream px-3">
          <Search className="h-4 w-4 text-cocoa-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search reviews..."
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-cocoa-muted"
          />
        </div>
        <select
          value={approved}
          onChange={(e) => { setApproved(e.target.value); setPage(1); }}
          className="rounded-xl border border-blush-100 bg-cream px-3 py-2 text-xs text-cocoa outline-none focus:border-rosegold"
        >
          <option value="all">All Reviews</option>
          <option value="true">Approved</option>
          <option value="false">Pending Approval</option>
        </select>
      </div>

      {loading ? <Loader /> : reviews.length === 0 ? (
        <EmptyState icon={MessageSquare} title="No reviews found" />
      ) : (
        <>
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-2xl border border-blush-100 bg-white p-5 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-100 font-display text-sm text-rosegold">
                      {r.user?.name?.charAt(0) || 'U'}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-cocoa">{r.user?.name || 'Customer'}</p>
                      <p className="text-[10px] text-cocoa-muted">{r.user?.email} · {formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Rating value={r.rating} size={13} />
                    <StatusBadge status={r.isApproved ? 'active' : 'pending'} />
                  </div>
                </div>
                <p className="mt-3 text-xs font-semibold text-cocoa">On: {r.product?.name || 'Product'}</p>
                {r.title && <p className="mt-1 text-sm font-semibold text-cocoa">{r.title}</p>}
                <p className="mt-1 text-xs leading-relaxed text-cocoa-light">{r.comment}</p>
                <div className="mt-4 flex items-center gap-3 border-t border-blush-50 pt-3">
                  {r.isVerifiedPurchase && <span className="text-[10px] font-semibold text-emerald-700">✓ Verified Purchase</span>}
                  <div className="ml-auto flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleApproval(r)}
                      className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition ${
                        r.isApproved ? 'border border-amber-200 text-amber-700 hover:bg-amber-50' : 'bg-emerald-600 text-white hover:bg-emerald-700'
                      }`}
                    >
                      {r.isApproved ? <><X className="h-3.5 w-3.5" /> Unapprove</> : <><Check className="h-3.5 w-3.5" /> Approve</>}
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(r)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-100 px-3.5 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-xs text-cocoa-muted">Total {pagination.total} reviews</div>
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}

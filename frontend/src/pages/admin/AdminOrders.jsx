import { useCallback, useEffect, useState } from 'react';
import { Search, Eye, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import { formatINR, formatDateTime, capitalize } from '../../utils/format.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Loader from '../../components/common/Loader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

const orderStatuses = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
const paymentStatuses = ['pending', 'paid', 'failed', 'refunded'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [paymentStatus, setPaymentStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminService.getOrders({
        search: search || undefined,
        status,
        paymentStatus,
        page,
        limit: 15,
      });
      setOrders(d.orders);
      setPagination(d.pagination);
    } catch (err) {
      toast.error(err?.message || 'Unable to load orders');
    } finally {
      setLoading(false);
    }
  }, [search, status, paymentStatus, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const patch = async (id, action, payload, successMsg) => {
    setBusy(true);
    try {
      const d = await action(id, ...payload);
      toast.success(d.message || successMsg);
      if (selected && selected._id === id) setSelected(d.order);
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to update order');
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-blush-100 bg-cream px-3 py-2 text-xs text-cocoa outline-none focus:border-rosegold';

  return (
    <div>
      <PageHeader title="Orders" subtitle="Track, fulfil and manage every customer order." />

      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-blush-100 bg-white p-4 shadow-card">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl bg-cream px-3">
          <Search className="h-4 w-4 text-cocoa-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Order number, customer or phone..."
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-cocoa-muted"
          />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={inputClass}>
          <option value="all">All Statuses</option>
          {orderStatuses.map((s) => <option key={s} value={s}>{capitalize(s)}</option>)}
        </select>
        <select value={paymentStatus} onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }} className={inputClass}>
          <option value="all">All Payments</option>
          {paymentStatuses.map((s) => <option key={s} value={s}>{capitalize(s)}</option>)}
        </select>
      </div>

      {loading ? <Loader /> : orders.length === 0 ? (
        <EmptyState icon={Eye} title="No orders found" description="Try adjusting your filters." />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-blush-100 bg-white shadow-card">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead>
                <tr className="border-b border-blush-100 bg-blush-50/40 text-[10px] uppercase tracking-wider text-cocoa-muted">
                  <th className="px-5 py-3.5 font-semibold">Order</th>
                  <th className="px-4 py-3.5 font-semibold">Customer</th>
                  <th className="px-4 py-3.5 font-semibold">Date</th>
                  <th className="px-4 py-3.5 font-semibold">Payment</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Total</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blush-50">
                {orders.map((o) => (
                  <tr key={o._id} className="hover:bg-blush-50/40">
                    <td className="px-5 py-3 font-semibold text-cocoa">{o.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-cocoa">{o.shippingAddress?.fullName || o.user?.name || 'Guest'}</p>
                      <p className="text-[10px] text-cocoa-muted">{o.user?.email || o.shippingAddress?.phone}</p>
                    </td>
                    <td className="px-4 py-3 text-cocoa-muted">{formatDateTime(o.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <StatusBadge status={o.paymentStatus} />
                        <span className="text-[10px] uppercase text-cocoa-muted">{o.paymentMethod}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={o.orderStatus} /></td>
                    <td className="px-4 py-3 text-right font-semibold text-cocoa">{formatINR(o.total)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => { setSelected(o); setNote(''); }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-blush-200 px-3 py-1.5 text-[11px] font-semibold text-cocoa transition hover:border-rosegold hover:text-rosegold"
                      >
                        <Eye className="h-3.5 w-3.5" /> Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-xs text-cocoa-muted">Total {pagination.total} orders</div>
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected ? `Order ${selected.orderNumber}` : ''} maxWidth="max-w-2xl">
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={selected.orderStatus} />
              <StatusBadge status={selected.paymentStatus} />
              <span className="text-xs text-cocoa-muted">{formatDateTime(selected.createdAt)}</span>
              <span className="ml-auto font-display text-xl text-cocoa">{formatINR(selected.total)}</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white p-4 text-xs">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-rosegold">Shipping Address</p>
                <p className="font-semibold text-cocoa">{selected.shippingAddress?.fullName}</p>
                <p className="mt-1 text-cocoa-light">{selected.shippingAddress?.line1}{selected.shippingAddress?.line2 ? `, ${selected.shippingAddress.line2}` : ''}, {selected.shippingAddress?.city}, {selected.shippingAddress?.state} {selected.shippingAddress?.pincode}</p>
                <p className="mt-1 text-cocoa-muted">{selected.shippingAddress?.phone}</p>
              </div>
              <div className="rounded-xl bg-white p-4 text-xs">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-rosegold">Payment Summary</p>
                <div className="space-y-1 text-cocoa-light">
                  <div className="flex justify-between"><span>Subtotal</span><span>{formatINR(selected.subtotal)}</span></div>
                  <div className="flex justify-between"><span>Delivery</span><span>{selected.deliveryCharges ? formatINR(selected.deliveryCharges) : 'FREE'}</span></div>
                  {selected.discount > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {selected.couponCode ? `(${selected.couponCode})` : ''}</span><span>-{formatINR(selected.discount)}</span></div>}
                  <div className="flex justify-between border-t border-blush-100 pt-1 font-semibold text-cocoa"><span>Total</span><span>{formatINR(selected.total)}</span></div>
                </div>
                <p className="mt-2 text-[10px] uppercase tracking-wider text-cocoa-muted">Method: {selected.paymentMethod}</p>
              </div>
            </div>

            <div className="rounded-xl bg-white p-4">
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-rosegold">Items</p>
              <div className="space-y-3">
                {selected.items?.map((item, i) => (
                  <div key={item._id || i} className="flex items-center gap-3">
                    <img src={item.image} alt="" className="h-12 w-10 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-cocoa">{item.name}</p>
                      <p className="text-[10px] text-cocoa-muted">{item.brand} · Qty {item.quantity} × {formatINR(item.price)}</p>
                    </div>
                    <span className="text-xs font-semibold text-cocoa">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>

            {selected.trackingEvents?.length > 0 && (
              <div className="rounded-xl bg-white p-4">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-rosegold">Tracking History</p>
                <div className="space-y-1.5">
                  {[...selected.trackingEvents].reverse().map((ev, i) => (
                    <p key={i} className="text-[11px] text-cocoa-light">
                      <span className="font-semibold capitalize text-cocoa">{capitalize(ev.status)}:</span> {ev.note}
                      <span className="ml-2 text-cocoa-muted">· {formatDateTime(ev.timestamp || selected.createdAt)}</span>
                    </p>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-xl bg-white p-4">
              <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-wider text-rosegold">Optional Note</label>
              <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note for status/payment change..." className={inputClass} />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold text-cocoa">Order Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {orderStatuses.map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={busy || selected.orderStatus === s}
                      onClick={() => patch(selected._id, adminService.updateOrderStatus, [s, note], 'Order status updated')}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold capitalize transition ${
                        selected.orderStatus === s
                          ? 'bg-cocoa text-white'
                          : 'border border-blush-200 text-cocoa-light hover:border-rosegold hover:text-rosegold disabled:opacity-50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold text-cocoa">Payment Status</p>
                <div className="flex flex-wrap gap-1.5">
                  {paymentStatuses.map((s) => (
                    <button
                      key={s}
                      type="button"
                      disabled={busy || selected.paymentStatus === s}
                      onClick={() => patch(selected._id, adminService.updatePaymentStatus, [s, note], 'Payment status updated')}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold capitalize transition ${
                        selected.paymentStatus === s
                          ? 'bg-rosegold text-white'
                          : 'border border-blush-200 text-cocoa-light hover:border-rosegold hover:text-rosegold disabled:opacity-50'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {['placed', 'processing'].includes(selected.orderStatus) && (
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  if (!window.confirm('Cancel this order and restore stock?')) return;
                  patch(selected._id, adminService.cancelOrder, [], 'Order cancelled');
                }}
                className="inline-flex items-center gap-2 rounded-full border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" /> Cancel Order & Restore Stock
              </button>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

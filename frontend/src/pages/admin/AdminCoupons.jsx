import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, TicketPercent, Copy } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import { formatINR, formatDate } from '../../utils/format.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Loader from '../../components/common/Loader.jsx';

const today = new Date().toISOString().slice(0, 10);
const blank = {
  code: '', description: '', discountType: 'percentage', discountValue: '',
  minOrderAmount: 0, maxDiscount: 0, usageLimit: 100, expiresAt: today, isActive: true,
};

export default function AdminCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminService.getCoupons();
      setCoupons(d.coupons);
    } catch (err) {
      toast.error(err?.message || 'Unable to load coupons');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditingId(null); setForm(blank); setModal(true); };
  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      code: c.code || '', description: c.description || '', discountType: c.discountType || 'percentage',
      discountValue: String(c.discountValue ?? ''), minOrderAmount: c.minOrderAmount ?? 0,
      maxDiscount: c.maxDiscount ?? 0, usageLimit: c.usageLimit ?? 100,
      expiresAt: c.expiresAt ? new Date(c.expiresAt).toISOString().slice(0, 10) : today,
      isActive: c.isActive !== false,
    });
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        code: form.code.trim().toUpperCase(),
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscount: Number(form.maxDiscount) || 0,
        usageLimit: Number(form.usageLimit) || 100,
        expiresAt: new Date(`${form.expiresAt}T23:59:59`).toISOString(),
      };
      const d = editingId
        ? await adminService.updateCoupon(editingId, payload)
        : await adminService.createCoupon(payload);
      toast.success(d.message || 'Coupon saved');
      setModal(false);
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to save coupon');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
    try {
      await adminService.deleteCoupon(c._id);
      toast.success('Coupon deleted');
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete coupon');
    }
  };

  const inputClass = 'w-full rounded-xl border border-blush-100 bg-cream px-3.5 py-2.5 text-sm text-cocoa outline-none focus:border-rosegold';
  const labelClass = 'mb-1.5 block text-xs font-semibold text-cocoa';

  return (
    <div>
      <PageHeader
        title="Coupons & Offers"
        subtitle="Create promotional codes and track redemptions."
        action={
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-rosegold">
            <Plus className="h-4 w-4" /> Add Coupon
          </button>
        }
      />

      {loading ? <Loader /> : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {coupons.map((c) => {
            const expired = new Date(c.expiresAt) < new Date();
            return (
              <div key={c._id} className="rounded-2xl border border-blush-100 bg-white p-5 shadow-card">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blush-100 text-rosegold"><TicketPercent className="h-4 w-4" /></span>
                    <div>
                      <p className="font-display text-lg tracking-wide text-cocoa">{c.code}</p>
                      <p className="text-[10px] uppercase tracking-wider text-rosegold">
                        {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `${formatINR(c.discountValue)} OFF`}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <StatusBadge status={!c.isActive ? 'archived' : expired ? 'failed' : 'active'} />
                    <button
                      type="button"
                      onClick={() => { navigator.clipboard?.writeText(c.code); toast.success('Code copied'); }}
                      className="text-[10px] text-cocoa-muted hover:text-rosegold"
                      aria-label="Copy code"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {c.description && <p className="mt-3 text-xs text-cocoa-light">{c.description}</p>}
                <div className="mt-4 space-y-1 border-t border-blush-50 pt-3 text-[11px] text-cocoa-muted">
                  <p>Min order: {formatINR(c.minOrderAmount || 0)} {c.maxDiscount ? `· Max discount: ${formatINR(c.maxDiscount)}` : ''}</p>
                  <p>Used {c.usedCount || 0} / {c.usageLimit || 100} · Expires {formatDate(c.expiresAt)}</p>
                </div>
                <div className="mt-4 flex justify-end gap-2 border-t border-blush-50 pt-3">
                  <button type="button" onClick={() => openEdit(c)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-rosegold hover:underline">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button type="button" onClick={() => remove(c)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Coupon' : 'Add Coupon'}>
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Coupon Code *</label>
              <input required minLength={3} maxLength={30} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="GLOW20" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Discount Type *</label>
              <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className={inputClass}>
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Discount Value *</label>
              <input required type="number" min="1" max={form.discountType === 'percentage' ? 100 : undefined} value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Expiry Date *</label>
              <input required type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Min Order Amount (₹)</label>
              <input type="number" min="0" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Max Discount (₹)</label>
              <input type="number" min="0" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Usage Limit</label>
              <input type="number" min="1" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Flat 20% off on your beauty haul" className={inputClass} />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-cocoa-light">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-rosegold" /> Active
          </label>
          <button type="submit" disabled={saving} className="w-full rounded-full bg-cocoa py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60">
            {saving ? 'Saving...' : editingId ? 'Update Coupon' : 'Create Coupon'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

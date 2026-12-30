import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Image as ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Loader from '../../components/common/Loader.jsx';

const blank = {
  title: '', subtitle: '', description: '', badge: '', image: '',
  ctaText: 'Shop Now', ctaLink: '/shop', position: 'hero', sortOrder: 0, isActive: true,
};

export default function AdminBanners() {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminService.getBanners();
      setBanners(d.banners);
    } catch (err) {
      toast.error(err?.message || 'Unable to load banners');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditingId(null); setForm(blank); setModal(true); };
  const openEdit = (b) => {
    setEditingId(b._id);
    setForm({
      title: b.title || '', subtitle: b.subtitle || '', description: b.description || '',
      badge: b.badge || '', image: b.image || '', ctaText: b.ctaText || 'Shop Now',
      ctaLink: b.ctaLink || '/shop', position: b.position || 'hero',
      sortOrder: b.sortOrder ?? 0, isActive: b.isActive !== false,
    });
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, sortOrder: Number(form.sortOrder) || 0 };
      const d = editingId
        ? await adminService.updateBanner(editingId, payload)
        : await adminService.createBanner(payload);
      toast.success(d.message || 'Banner saved');
      setModal(false);
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to save banner');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete banner "${b.title}"?`)) return;
    try {
      await adminService.deleteBanner(b._id);
      toast.success('Banner deleted');
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete banner');
    }
  };

  const inputClass = 'w-full rounded-xl border border-blush-100 bg-cream px-3.5 py-2.5 text-sm text-cocoa outline-none focus:border-rosegold';
  const labelClass = 'mb-1.5 block text-xs font-semibold text-cocoa';

  return (
    <div>
      <PageHeader
        title="Banners"
        subtitle="Control hero slides and promotional banners across the store."
        action={
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-rosegold">
            <Plus className="h-4 w-4" /> Add Banner
          </button>
        }
      />

      {loading ? <Loader /> : (
        <div className="grid gap-5 md:grid-cols-2">
          {banners.map((b) => (
            <div key={b._id} className="overflow-hidden rounded-2xl border border-blush-100 bg-white shadow-card">
              <div className="relative h-44 bg-blush-50">
                {b.image ? <img src={b.image} alt={b.title} className="h-full w-full object-cover" /> : (
                  <div className="flex h-full items-center justify-center text-rosegold"><ImageIcon className="h-10 w-10" /></div>
                )}
                <div className="absolute left-3 top-3 flex gap-1.5">
                  <span className="rounded-full bg-cocoa/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white">{b.position}</span>
                  <StatusBadge status={b.isActive ? 'active' : 'draft'} />
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl text-cocoa">{b.title}</h3>
                    <p className="mt-0.5 text-xs text-rosegold">{b.subtitle}</p>
                  </div>
                  <span className="text-[10px] text-cocoa-muted">Order {b.sortOrder}</span>
                </div>
                {b.description && <p className="mt-2 line-clamp-2 text-xs text-cocoa-light">{b.description}</p>}
                <p className="mt-3 text-[11px] text-cocoa-muted">CTA: {b.ctaText} → {b.ctaLink}</p>
                <div className="mt-4 flex justify-end gap-3 border-t border-blush-50 pt-3">
                  <button type="button" onClick={() => openEdit(b)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-rosegold hover:underline">
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button type="button" onClick={() => remove(b)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-500 hover:underline">
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Banner' : 'Add Banner'} maxWidth="max-w-2xl">
        <form onSubmit={save} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Title *</label>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Subtitle</label>
              <input value={form.subtitle} onChange={(e) => setForm({ ...form, subtitle: e.target.value })} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Image URL *</label>
              <input required value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://images.unsplash.com/..." className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Badge</label>
              <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} placeholder="New Collection" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Position</label>
              <select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className={inputClass}>
                <option value="hero">Hero</option>
                <option value="promo">Promo</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>CTA Text</label>
              <input value={form.ctaText} onChange={(e) => setForm({ ...form, ctaText: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>CTA Link</label>
              <input value={form.ctaLink} onChange={(e) => setForm({ ...form, ctaLink: e.target.value })} placeholder="/shop" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Sort Order</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Description</label>
              <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-cocoa-light">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-rosegold" /> Active
          </label>
          <button type="submit" disabled={saving} className="w-full rounded-full bg-cocoa py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60">
            {saving ? 'Saving...' : editingId ? 'Update Banner' : 'Create Banner'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

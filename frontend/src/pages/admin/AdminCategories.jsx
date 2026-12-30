import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Layers } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Loader from '../../components/common/Loader.jsx';

const blank = { name: '', description: '', image: '', icon: '', sortOrder: 0, isActive: true };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminService.getCategories();
      setCategories(d.categories);
    } catch (err) {
      toast.error(err?.message || 'Unable to load categories');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setEditingId(null); setForm(blank); setModal(true); };
  const openEdit = (c) => {
    setEditingId(c._id);
    setForm({
      name: c.name || '', description: c.description || '', image: c.image || '',
      icon: c.icon || '', sortOrder: c.sortOrder ?? 0, isActive: c.isActive !== false,
    });
    setModal(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = editingId
        ? await adminService.updateCategory(editingId, form)
        : await adminService.createCategory(form);
      toast.success(d.message || 'Category saved');
      setModal(false);
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to save category');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.name}"?`)) return;
    try {
      await adminService.deleteCategory(c._id);
      toast.success('Category deleted');
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete category');
    }
  };

  const inputClass = 'w-full rounded-xl border border-blush-100 bg-cream px-3.5 py-2.5 text-sm text-cocoa outline-none focus:border-rosegold';
  const labelClass = 'mb-1.5 block text-xs font-semibold text-cocoa';

  return (
    <div>
      <PageHeader
        title="Categories"
        subtitle="Organize your storefront collections and navigation."
        action={
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-rosegold"
          >
            <Plus className="h-4 w-4" /> Add Category
          </button>
        }
      />

      {loading ? <Loader /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => (
            <div key={c._id} className="overflow-hidden rounded-2xl border border-blush-100 bg-white shadow-card">
              <div className="relative h-36 bg-blush-50">
                {c.image ? <img src={c.image} alt={c.name} className="h-full w-full object-cover" /> : (
                  <div className="flex h-full items-center justify-center text-rosegold"><Layers className="h-10 w-10" /></div>
                )}
                <div className="absolute right-3 top-3"><StatusBadge status={c.isActive ? 'active' : 'draft'} /></div>
              </div>
              <div className="p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg text-cocoa">{c.name}</h3>
                    <p className="text-[10px] uppercase tracking-wider text-rosegold">{c.productCount} product(s) · Order {c.sortOrder}</p>
                  </div>
                  <div className="flex gap-1">
                    <button type="button" onClick={() => openEdit(c)} className="flex h-8 w-8 items-center justify-center rounded-lg text-cocoa-muted hover:bg-blush-50 hover:text-rosegold" aria-label="Edit category">
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button type="button" onClick={() => remove(c)} className="flex h-8 w-8 items-center justify-center rounded-lg text-cocoa-muted hover:bg-red-50 hover:text-red-600" aria-label="Delete category">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {c.description && <p className="mt-2 line-clamp-2 text-xs text-cocoa-muted">{c.description}</p>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editingId ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className={labelClass}>Name *</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Description</label>
            <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Image URL</label>
            <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="https://images.unsplash.com/..." className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Sort Order</label>
              <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Icon Name</label>
              <input value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="Sparkles" className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-cocoa-light">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-rosegold" /> Active
          </label>
          <button type="submit" disabled={saving} className="w-full rounded-full bg-cocoa py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60">
            {saving ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import { Search, Pencil, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import { formatINR, formatDate } from '../../utils/format.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Modal from '../../components/common/Modal.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Loader from '../../components/common/Loader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AdminCustomers() {
  const [customers, setCustomers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', isActive: true });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminService.getCustomers({ search: search || undefined, page, limit: 15 });
      setCustomers(d.customers);
      setPagination(d.pagination);
    } catch (err) {
      toast.error(err?.message || 'Unable to load customers');
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const openEdit = (c) => {
    setEditing(c._id);
    setForm({ name: c.name || '', email: c.email || '', phone: c.phone || '', isActive: c.isActive !== false });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const d = await adminService.updateCustomer(editing, form);
      toast.success(d.message || 'Customer updated');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to update customer');
    } finally {
      setSaving(false);
    }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete customer "${c.name}"?`)) return;
    try {
      await adminService.deleteCustomer(c._id);
      toast.success('Customer deleted');
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete customer');
    }
  };

  const inputClass = 'w-full rounded-xl border border-blush-100 bg-cream px-3.5 py-2.5 text-sm text-cocoa outline-none focus:border-rosegold';

  return (
    <div>
      <PageHeader title="Customers" subtitle="View customer accounts, spending and account status." />

      <div className="mb-5 flex items-center gap-2 rounded-2xl border border-blush-100 bg-white p-4 shadow-card">
        <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl bg-cream px-3">
          <Search className="h-4 w-4 text-cocoa-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email or phone..."
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-cocoa-muted"
          />
        </div>
      </div>

      {loading ? <Loader /> : customers.length === 0 ? (
        <EmptyState icon={Users} title="No customers found" />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-blush-100 bg-white shadow-card">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-blush-100 bg-blush-50/40 text-[10px] uppercase tracking-wider text-cocoa-muted">
                  <th className="px-5 py-3.5 font-semibold">Customer</th>
                  <th className="px-4 py-3.5 font-semibold">Phone</th>
                  <th className="px-4 py-3.5 font-semibold">Joined</th>
                  <th className="px-4 py-3.5 font-semibold">Orders</th>
                  <th className="px-4 py-3.5 font-semibold">Total Spent</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blush-50">
                {customers.map((c) => (
                  <tr key={c._id} className="hover:bg-blush-50/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-100 font-display text-sm text-rosegold">
                          {c.name?.charAt(0) || 'U'}
                        </span>
                        <div>
                          <p className="font-semibold text-cocoa">{c.name}</p>
                          <p className="text-[10px] text-cocoa-muted">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-cocoa-light">{c.phone || '—'}</td>
                    <td className="px-4 py-3 text-cocoa-muted">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3 font-semibold text-cocoa">{c.totalOrders || 0}</td>
                    <td className="px-4 py-3 font-semibold text-cocoa">{formatINR(c.totalSpent || 0)}</td>
                    <td className="px-4 py-3"><StatusBadge status={c.isActive ? 'active' : 'archived'} /></td>
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => openEdit(c)} className="mr-1 inline-flex h-8 w-8 items-center justify-center rounded-lg text-cocoa-muted hover:bg-blush-50 hover:text-rosegold" aria-label="Edit customer">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button type="button" onClick={() => remove(c)} className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-cocoa-muted hover:bg-red-50 hover:text-red-600" aria-label="Delete customer">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-xs text-cocoa-muted">Total {pagination.total} customers</div>
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </>
      )}

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit Customer">
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Name</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Email</label>
            <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-cocoa">Phone</label>
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
          </div>
          <label className="flex items-center gap-2 text-xs font-medium text-cocoa-light">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-rosegold" /> Active account
          </label>
          <button type="submit" disabled={saving} className="w-full rounded-full bg-cocoa py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60">
            {saving ? 'Saving...' : 'Update Customer'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

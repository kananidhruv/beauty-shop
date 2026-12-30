import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2, Package, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import { catalogService } from '../../services/catalogService.js';
import { formatINR } from '../../utils/format.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import StatusBadge from '../../components/admin/StatusBadge.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import Loader from '../../components/common/Loader.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function AdminProducts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [lowStock, setLowStock] = useState(false);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    catalogService.getCategories().then((d) => setCategories(d.categories)).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const d = await adminService.getProducts({
        search: search || undefined,
        category: category !== 'all' ? category : undefined,
        lowStock: lowStock ? 'true' : undefined,
        page,
        limit: 12,
      });
      setProducts(d.products);
      setPagination(d.pagination);
    } catch (err) {
      toast.error(err?.message || 'Unable to load products');
    } finally {
      setLoading(false);
    }
  }, [search, category, lowStock, page]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const remove = async (id, name) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await adminService.deleteProduct(id);
      toast.success('Product deleted');
      load();
    } catch (err) {
      toast.error(err?.message || 'Unable to delete product');
    }
  };

  return (
    <div>
      <PageHeader
        title="Product Management"
        subtitle="Add, edit, price and stock your beauty catalogue."
        action={
          <Link
            to="/admin/products/new"
            className="inline-flex items-center gap-2 rounded-full bg-cocoa px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-rosegold"
          >
            <Plus className="h-4 w-4" /> Add Product
          </Link>
        }
      />

      <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-blush-100 bg-white p-4 shadow-card">
        <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl bg-cream px-3">
          <Search className="h-4 w-4 text-cocoa-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, brand or SKU..."
            className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-cocoa-muted"
          />
        </div>
        <select
          value={category}
          onChange={(e) => { setCategory(e.target.value); setPage(1); }}
          className="rounded-xl border border-blush-100 bg-cream px-3 py-2 text-xs text-cocoa outline-none focus:border-rosegold"
        >
          <option value="all">All Categories</option>
          {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-cocoa-light">
          <input type="checkbox" checked={lowStock} onChange={(e) => { setLowStock(e.target.checked); setPage(1); }} className="accent-rosegold" />
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600" /> Low stock only
        </label>
      </div>

      {loading ? (
        <Loader />
      ) : products.length === 0 ? (
        <EmptyState icon={Package} title="No products found" description="Try a different search or add a new product." actionLabel="Add Product" onAction={() => navigate('/admin/products/new')} />
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-blush-100 bg-white shadow-card">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-blush-100 bg-blush-50/40 text-[10px] uppercase tracking-wider text-cocoa-muted">
                  <th className="px-5 py-3.5 font-semibold">Product</th>
                  <th className="px-4 py-3.5 font-semibold">Category</th>
                  <th className="px-4 py-3.5 font-semibold">Price</th>
                  <th className="px-4 py-3.5 font-semibold">Stock</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                  <th className="px-4 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blush-50">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-blush-50/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images?.[0]} alt="" className="h-12 w-10 rounded-lg object-cover" />
                        <div>
                          <p className="font-semibold text-cocoa">{p.name}</p>
                          <p className="text-[10px] uppercase tracking-wider text-rosegold">{p.brand} · {p.sku || '—'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-cocoa-light">{p.category?.name || '—'}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-cocoa">{formatINR(p.price)}</p>
                      {p.originalPrice > p.price && <p className="text-[10px] text-cocoa-muted line-through">{formatINR(p.originalPrice)}</p>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                        p.stock === 0 ? 'bg-red-50 text-red-600' : p.stock <= 10 ? 'bg-amber-50 text-amber-700' : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/products/${p._id}`)}
                        className="mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-cocoa-muted transition hover:bg-blush-100 hover:text-rosegold"
                        aria-label="Edit product"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(p._id, p.name)}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-cocoa-muted transition hover:bg-red-50 hover:text-red-600"
                        aria-label="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 text-xs text-cocoa-muted">Total {pagination.total} products</div>
          <Pagination page={pagination.page} pages={pagination.pages} onChange={setPage} />
        </>
      )}
    </div>
  );
}

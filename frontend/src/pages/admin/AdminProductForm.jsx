import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, UploadCloud, ImagePlus, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { adminService } from '../../services/adminService.js';
import { catalogService } from '../../services/catalogService.js';
import PageHeader from '../../components/admin/PageHeader.jsx';
import Loader from '../../components/common/Loader.jsx';

const blank = {
  name: '', brand: '', category: '', sku: '', size: '',
  shortDescription: '', description: '', ingredients: '', howToUse: '',
  price: '', originalPrice: '', stock: '25', status: 'active',
  images: [], tags: '',
  isFeatured: false, isBestSeller: false, isNewArrival: false, isTrending: false,
};

export default function AdminProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(blank);
  const [categories, setCategories] = useState([]);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminService.getCategories().then((d) => setCategories(d.categories)).catch(() => {});
    if (!isEdit) return;
    setLoading(true);
    catalogService.getProductById(id)
      .then((d) => {
        const p = d.product;
        setForm({
          name: p.name || '', brand: p.brand || '', category: p.category?._id || p.category || '',
          sku: p.sku || '', size: p.size || '',
          shortDescription: p.shortDescription || '', description: p.description || '',
          ingredients: p.ingredients || '', howToUse: p.howToUse || '',
          price: String(p.price ?? ''), originalPrice: String(p.originalPrice ?? ''),
          stock: String(p.stock ?? 0), status: p.status || 'active',
          images: p.images || [], tags: Array.isArray(p.tags) ? p.tags.join(', ') : '',
          isFeatured: Boolean(p.isFeatured), isBestSeller: Boolean(p.isBestSeller),
          isNewArrival: Boolean(p.isNewArrival), isTrending: Boolean(p.isTrending),
        });
      })
      .catch((err) => toast.error(err?.message || 'Unable to load product'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const setField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    if (form.images.includes(url)) return toast.error('Image already added');
    setField('images', [...form.images, url]);
    setImageUrl('');
  };

  const removeImage = (index) => setField('images', form.images.filter((_, i) => i !== index));

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const d = await adminService.uploadImages(files);
      setField('images', [...form.images, ...d.urls]);
      toast.success(d.message || 'Images uploaded');
    } catch (err) {
      toast.error(err?.message || 'Image upload failed. Add image URLs instead.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.images.length) return toast.error('Add at least one product image');
    if (Number(form.originalPrice) < Number(form.price)) {
      return toast.error('Original price cannot be lower than selling price');
    }
    setSaving(true);
    const payload = { ...form };
    try {
      const d = isEdit
        ? await adminService.updateProduct(id, payload)
        : await adminService.createProduct(payload);
      toast.success(d.message || 'Product saved');
      navigate('/admin/products');
    } catch (err) {
      toast.error(err?.message || 'Unable to save product');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-blush-100 bg-cream px-3.5 py-2.5 text-sm text-cocoa outline-none focus:border-rosegold focus:ring-2 focus:ring-rosegold/15';
  const labelClass = 'mb-1.5 block text-xs font-semibold text-cocoa';

  if (loading) return <Loader full message="Loading product..." />;

  return (
    <div>
      <Link to="/admin/products" className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-rosegold hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Products
      </Link>
      <PageHeader
        title={isEdit ? 'Edit Product' : 'Add New Product'}
        subtitle={isEdit ? 'Update details, pricing, inventory and imagery.' : 'Create a new addition to your beauty catalogue.'}
      />

      <form onSubmit={submit} className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Basic info */}
          <section className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <h2 className="mb-5 font-display text-xl text-cocoa">Basic Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass}>Product Name *</label>
                <input required value={form.name} onChange={(e) => setField('name', e.target.value)} className={inputClass} placeholder="e.g. Velvet Rose Lipstick" />
              </div>
              <div>
                <label className={labelClass}>Brand *</label>
                <input required value={form.brand} onChange={(e) => setField('brand', e.target.value)} className={inputClass} placeholder="e.g. Glowora" />
              </div>
              <div>
                <label className={labelClass}>Category *</label>
                <select required value={form.category} onChange={(e) => setField('category', e.target.value)} className={inputClass}>
                  <option value="">Select category</option>
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className={labelClass}>SKU</label>
                <input value={form.sku} onChange={(e) => setField('sku', e.target.value)} className={inputClass} placeholder="BB-LIP-001" />
              </div>
              <div>
                <label className={labelClass}>Size / Volume</label>
                <input value={form.size} onChange={(e) => setField('size', e.target.value)} className={inputClass} placeholder="50 ml" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Short Description</label>
                <input value={form.shortDescription} onChange={(e) => setField('shortDescription', e.target.value)} className={inputClass} placeholder="A quick highlight for product cards" />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Full Description *</label>
                <textarea required rows={4} value={form.description} onChange={(e) => setField('description', e.target.value)} className={inputClass} placeholder="Describe texture, benefits and how it feels..." />
              </div>
              <div>
                <label className={labelClass}>Key Ingredients</label>
                <textarea rows={2} value={form.ingredients} onChange={(e) => setField('ingredients', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>How To Use</label>
                <textarea rows={2} value={form.howToUse} onChange={(e) => setField('howToUse', e.target.value)} className={inputClass} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Tags (comma separated)</label>
                <input value={form.tags} onChange={(e) => setField('tags', e.target.value)} className={inputClass} placeholder="vegan, cruelty-free, hydration" />
              </div>
            </div>
          </section>

          {/* Images */}
          <section className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <h2 className="mb-1 font-display text-xl text-cocoa">Product Images</h2>
            <p className="mb-4 text-xs text-cocoa-muted">Upload photos (Cloudinary) or paste verified image URLs. First image is the cover.</p>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-rosegold">
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                {uploading ? 'Uploading...' : 'Upload Images'}
                <input type="file" accept="image/*" multiple onChange={handleUpload} className="hidden" disabled={uploading} />
              </label>
              <div className="flex min-w-[220px] flex-1 items-center gap-2">
                <input
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addImageUrl(); } }}
                  placeholder="https://images.unsplash.com/..."
                  className={inputClass}
                />
                <button type="button" onClick={addImageUrl} className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-rosegold px-4 py-2.5 text-xs font-semibold text-rosegold hover:bg-blush-50">
                  <ImagePlus className="h-4 w-4" /> Add
                </button>
              </div>
            </div>
            {form.images.length ? (
              <div className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5">
                {form.images.map((url, index) => (
                  <div key={`${url}-${index}`} className="group relative overflow-hidden rounded-xl border border-blush-100">
                    <img src={url} alt={`Product ${index + 1}`} className="h-28 w-full object-cover" />
                    {index === 0 && <span className="absolute left-1.5 top-1.5 rounded-full bg-cocoa/80 px-2 py-0.5 text-[9px] font-semibold text-white">Cover</span>}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      aria-label="Remove image"
                      className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-cocoa opacity-0 transition group-hover:opacity-100 hover:text-red-600"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-dashed border-blush-200 py-6 text-center text-xs text-cocoa-muted">No images added yet</p>
            )}
          </section>
        </div>

        <div className="space-y-6">
          {/* Pricing & stock */}
          <section className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <h2 className="mb-5 font-display text-xl text-cocoa">Pricing & Stock</h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Selling Price (₹) *</label>
                <input required type="number" min="1" step="0.01" value={form.price} onChange={(e) => {
                  const val = e.target.value;
                  setForm((f) => ({ ...f, price: val, originalPrice: f.originalPrice && Number(f.originalPrice) >= Number(val) ? f.originalPrice : val }));
                }} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Original / MRP (₹) *</label>
                <input required type="number" min="1" step="0.01" value={form.originalPrice} onChange={(e) => setField('originalPrice', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Stock Quantity *</label>
                <input required type="number" min="0" value={form.stock} onChange={(e) => setField('stock', e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Status</label>
                <select value={form.status} onChange={(e) => setField('status', e.target.value)} className={inputClass}>
                  <option value="active">Active</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
            </div>
          </section>

          {/* Merchandising */}
          <section className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
            <h2 className="mb-4 font-display text-xl text-cocoa">Merchandising</h2>
            <div className="space-y-3">
              {[
                ['isFeatured', 'Featured on homepage'],
                ['isBestSeller', 'Best seller'],
                ['isNewArrival', 'New arrival'],
                ['isTrending', 'Trending now'],
              ].map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-3 text-xs font-medium text-cocoa-light">
                  <input type="checkbox" checked={Boolean(form[key])} onChange={(e) => setField(key, e.target.checked)} className="h-4 w-4 accent-rosegold" />
                  {label}
                </label>
              ))}
            </div>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-cocoa py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60"
          >
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}

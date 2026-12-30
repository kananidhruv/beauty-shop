import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User, Package, MapPin, KeyRound, Plus, Trash2, Check, Edit3,
  Truck, XCircle, Eye,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { userService } from '../services/userService.js';
import { authService } from '../services/authService.js';
import { orderService } from '../services/orderService.js';
import { formatINR, formatDate, capitalize } from '../utils/format.js';
import Loader from '../components/common/Loader.jsx';
import Modal from '../components/common/Modal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';

const tabs = [
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'orders', label: 'Order History', icon: Package },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'security', label: 'Password', icon: KeyRound },
];

const blankAddress = {
  label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', isDefault: false,
};

const statusStyles = {
  placed: 'bg-blush-100 text-rosegold',
  processing: 'bg-amber-50 text-amber-700',
  shipped: 'bg-sky-50 text-sky-700',
  delivered: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-red-50 text-red-700',
};

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = tabs.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'profile';
  const setTab = (id) => setParams({ tab: id });

  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [addressModal, setAddressModal] = useState(false);
  const [addressForm, setAddressForm] = useState(blankAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [savingAddress, setSavingAddress] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setProfileForm({ name: user?.name || '', phone: user?.phone || '' });
  }, [user]);

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const d = await userService.getOrders();
      setOrders(d.orders);
    } catch {
      setOrders([]);
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  useEffect(() => {
    if (tab === 'orders') loadOrders();
  }, [tab, loadOrders]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const d = await userService.updateProfile(profileForm);
      updateUser(d.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err?.message || 'Unable to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm({ ...blankAddress, fullName: user?.name || '', phone: user?.phone || '' });
    setAddressModal(true);
  };

  const openEditAddress = (addr) => {
    setEditingAddressId(addr._id);
    const { _id, ...rest } = addr;
    setAddressForm(rest);
    setAddressModal(true);
  };

  const saveAddress = async (e) => {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const d = editingAddressId
        ? await userService.updateAddress(editingAddressId, addressForm)
        : await userService.addAddress(addressForm);
      updateUser(d.user);
      setAddressModal(false);
      toast.success(d.message || 'Address saved');
    } catch (err) {
      toast.error(err?.message || 'Unable to save address');
    } finally {
      setSavingAddress(false);
    }
  };

  const removeAddress = async (id) => {
    try {
      const d = await userService.deleteAddress(id);
      updateUser(d.user);
      toast.success('Address removed');
    } catch (err) {
      toast.error(err?.message || 'Unable to remove address');
    }
  };

  const setDefaultAddress = async (addr) => {
    try {
      const { _id, __v, ...clean } = addr;
      const d = await userService.updateAddress(_id, { ...clean, isDefault: true });
      updateUser(d.user);
      toast.success('Default address updated');
    } catch (err) {
      toast.error(err?.message || 'Unable to update address');
    }
  };

  const handleCancelOrder = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      await orderService.cancelOrder(id, 'Cancelled by customer');
      toast.success('Order cancelled');
      loadOrders();
    } catch (err) {
      toast.error(err?.message || 'Unable to cancel order');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('New passwords do not match');
    }
    setSavingPassword(true);
    try {
      await authService.changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password changed successfully');
    } catch (err) {
      toast.error(err?.message || 'Unable to change password');
    } finally {
      setSavingPassword(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-blush-100 bg-white px-4 py-2.5 text-sm text-cocoa outline-none focus:border-rosegold focus:ring-2 focus:ring-rosegold/15';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 rounded-3xl bg-gradient-to-r from-blush-100/80 via-blush-50 to-cream px-6 py-8 sm:px-10">
        <div className="flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white font-display text-2xl text-rosegold shadow-card">
            {user?.name?.charAt(0) || 'B'}
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-rosegold">My Account</p>
            <h1 className="mt-1 font-display text-3xl text-cocoa">Hello, {user?.name?.split(' ')[0]}</h1>
            <p className="mt-1 text-xs text-cocoa-muted">{user?.email}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Side tabs */}
        <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                tab === id ? 'bg-cocoa text-white shadow-card' : 'border border-blush-100 bg-white text-cocoa-light hover:border-rosegold hover:text-rosegold'
              }`}
            >
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>

        <div className="lg:col-span-3">
          {/* Profile */}
          {tab === 'profile' && (
            <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card sm:p-8">
              <h2 className="font-display text-2xl text-cocoa">Personal Details</h2>
              <p className="mt-1 text-xs text-cocoa-muted">Keep your details up to date for a smoother checkout.</p>
              <form onSubmit={saveProfile} className="mt-6 max-w-lg space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">Full Name</label>
                  <input required minLength={2} value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">Email Address</label>
                  <input value={user?.email || ''} disabled className={`${inputClass} cursor-not-allowed bg-blush-50/50 text-cocoa-muted`} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">Phone Number</label>
                  <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} placeholder="+91 98765 43210" className={inputClass} />
                </div>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-full bg-cocoa px-8 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {/* Orders */}
          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl text-cocoa">Order History</h2>
              {loadingOrders ? (
                <Loader />
              ) : orders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders yet"
                  description="Your beauty haul will appear here once you place your first order."
                  actionLabel="Start Shopping"
                  actionTo="/shop"
                />
              ) : (
                orders.map((order) => (
                  <div key={order._id} className="rounded-2xl border border-blush-100 bg-white p-5 shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blush-50 pb-3">
                      <div>
                        <p className="text-xs font-bold tracking-wider text-cocoa">{order.orderNumber}</p>
                        <p className="mt-0.5 text-[11px] text-cocoa-muted">Placed {formatDate(order.createdAt)} · {order.items.length} item(s)</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-wider ${statusStyles[order.orderStatus] || 'bg-blush-50'}`}>
                          {capitalize(order.orderStatus)}
                        </span>
                        <span className="text-sm font-bold text-cocoa">{formatINR(order.total)}</span>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <div className="flex -space-x-2">
                        {order.items.slice(0, 4).map((item) => (
                          <img key={item._id || item.product} src={item.image} alt="" className="h-12 w-10 rounded-lg border-2 border-white object-cover" />
                        ))}
                      </div>
                      <p className="max-w-xs flex-1 truncate text-xs text-cocoa-light">
                        {order.items.map((i) => i.name).join(', ')}
                      </p>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/track/${order.orderNumber}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-blush-200 px-3.5 py-1.5 text-[11px] font-semibold text-cocoa transition hover:border-rosegold hover:text-rosegold"
                        >
                          <Truck className="h-3.5 w-3.5" /> Track
                        </Link>
                        <Link
                          to={`/order-confirmation/${order._id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-blush-200 px-3.5 py-1.5 text-[11px] font-semibold text-cocoa transition hover:border-rosegold hover:text-rosegold"
                        >
                          <Eye className="h-3.5 w-3.5" /> Details
                        </Link>
                        {['placed', 'processing'].includes(order.orderStatus) && (
                          <button
                            type="button"
                            onClick={() => handleCancelOrder(order._id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-red-100 px-3.5 py-1.5 text-[11px] font-semibold text-red-600 transition hover:bg-red-50"
                          >
                            <XCircle className="h-3.5 w-3.5" /> Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Addresses */}
          {tab === 'addresses' && (
            <div>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl text-cocoa">Saved Addresses</h2>
                  <p className="mt-1 text-xs text-cocoa-muted">Manage your delivery destinations.</p>
                </div>
                <button
                  type="button"
                  onClick={openAddAddress}
                  className="inline-flex items-center gap-2 rounded-full bg-cocoa px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-rosegold"
                >
                  <Plus className="h-4 w-4" /> Add Address
                </button>
              </div>

              {!user?.addresses?.length ? (
                <EmptyState
                  icon={MapPin}
                  title="No saved addresses"
                  description="Add an address to make your future checkouts effortless."
                  actionLabel="Add Address"
                  onAction={openAddAddress}
                />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {user.addresses.map((addr) => (
                    <div key={addr._id} className={`rounded-2xl border bg-white p-5 shadow-card ${addr.isDefault ? 'border-rosegold' : 'border-blush-100'}`}>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-rosegold">{addr.label || 'Address'}</span>
                        {addr.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blush-100 px-2.5 py-0.5 text-[10px] font-semibold text-rosegold">
                            <Check className="h-3 w-3" /> Default
                          </span>
                        )}
                      </div>
                      <p className="mt-3 text-sm font-semibold text-cocoa">{addr.fullName}</p>
                      <p className="mt-1 text-xs leading-relaxed text-cocoa-light">
                        {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} {addr.pincode}
                      </p>
                      <p className="mt-1 text-xs text-cocoa-muted">{addr.phone}</p>
                      <div className="mt-4 flex items-center gap-3 border-t border-blush-50 pt-3">
                        {!addr.isDefault && (
                          <button type="button" onClick={() => setDefaultAddress(addr)} className="text-[11px] font-semibold text-rosegold hover:underline">
                            Set Default
                          </button>
                        )}
                        <button type="button" onClick={() => openEditAddress(addr)} className="inline-flex items-center gap-1 text-[11px] font-medium text-cocoa-light hover:text-cocoa">
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button type="button" onClick={() => removeAddress(addr._id)} className="ml-auto inline-flex items-center gap-1 text-[11px] font-medium text-red-500 hover:text-red-700">
                          <Trash2 className="h-3 w-3" /> Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Security */}
          {tab === 'security' && (
            <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card sm:p-8">
              <h2 className="font-display text-2xl text-cocoa">Change Password</h2>
              <p className="mt-1 text-xs text-cocoa-muted">Use a strong password of at least 8 characters.</p>
              <form onSubmit={changePassword} className="mt-6 max-w-lg space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">Current Password</label>
                  <input type="password" required value={passwordForm.currentPassword} onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">New Password</label>
                  <input type="password" required minLength={8} value={passwordForm.newPassword} onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })} className={inputClass} />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-cocoa">Confirm New Password</label>
                  <input type="password" required minLength={8} value={passwordForm.confirmPassword} onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })} className={inputClass} />
                </div>
                <button type="submit" disabled={savingPassword} className="rounded-full bg-cocoa px-8 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60">
                  {savingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Address modal */}
      <Modal
        open={addressModal}
        onClose={() => setAddressModal(false)}
        title={editingAddressId ? 'Edit Address' : 'Add New Address'}
      >
        <form onSubmit={saveAddress} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Address Label</label>
              <select value={addressForm.label} onChange={(e) => setAddressForm({ ...addressForm, label: e.target.value })} className={inputClass}>
                <option>Home</option><option>Work</option><option>Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Full Name *</label>
              <input required value={addressForm.fullName} onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Phone *</label>
              <input required pattern="[0-9+\-\s]{10,15}" value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Pincode *</label>
              <input required pattern="[0-9]{6}" maxLength={6} value={addressForm.pincode} onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value.replace(/\D/g, '') })} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Address Line 1 *</label>
              <input required value={addressForm.line1} onChange={(e) => setAddressForm({ ...addressForm, line1: e.target.value })} className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">Address Line 2</label>
              <input value={addressForm.line2} onChange={(e) => setAddressForm({ ...addressForm, line2: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">City *</label>
              <input required value={addressForm.city} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} className={inputClass} />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-cocoa">State *</label>
              <input required value={addressForm.state} onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })} className={inputClass} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-cocoa-light">
            <input type="checkbox" checked={Boolean(addressForm.isDefault)} onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })} className="accent-rosegold" />
            Set as default address
          </label>
          <button type="submit" disabled={savingAddress} className="w-full rounded-full bg-cocoa py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60">
            {savingAddress ? 'Saving...' : editingAddressId ? 'Update Address' : 'Save Address'}
          </button>
        </form>
      </Modal>
    </div>
  );
}

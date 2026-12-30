import { MapPin, Check } from 'lucide-react';

const emptyAddress = {
  fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '', landmark: '',
};

export default function AddressForm({ value, onChange, savedAddresses = [] }) {
  const set = (key, val) => onChange({ ...value, [key]: val });

  const input =
    'w-full rounded-xl border border-blush-100 bg-white px-4 py-2.5 text-sm text-cocoa outline-none transition focus:border-rosegold focus:ring-2 focus:ring-rosegold/15';

  return (
    <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
      <div className="mb-5 flex items-center gap-2">
        <MapPin className="h-5 w-5 text-rosegold" />
        <h2 className="font-display text-xl text-cocoa">Shipping Address</h2>
      </div>

      {savedAddresses.length > 0 && (
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          {savedAddresses.map((addr) => {
            const selected = value._addressId === addr._id;
            return (
              <button
                key={addr._id}
                type="button"
                onClick={() => onChange({ ...addr, _addressId: addr._id })}
                className={`relative rounded-xl border p-3.5 text-left transition ${
                  selected ? 'border-rosegold bg-blush-50/70' : 'border-blush-100 hover:border-rosegold/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-cocoa">{addr.label || 'Address'}</span>
                  {addr.isDefault && (
                    <span className="rounded-full bg-blush-100 px-2 py-0.5 text-[9px] font-semibold uppercase text-rosegold">Default</span>
                  )}
                  {selected && <Check className="ml-auto h-4 w-4 text-rosegold" />}
                </div>
                <p className="mt-1.5 text-xs text-cocoa-light">{addr.fullName} · {addr.phone}</p>
                <p className="mt-0.5 line-clamp-2 text-[11px] text-cocoa-muted">
                  {addr.line1}, {addr.line2 ? `${addr.line2}, ` : ''}{addr.city}, {addr.state} {addr.pincode}
                </p>
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Full Name *</label>
          <input required value={value.fullName || ''} onChange={(e) => set('fullName', e.target.value)} placeholder="Recipient's full name" className={input} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Phone Number *</label>
          <input required pattern="[0-9+\-\s]{10,15}" value={value.phone || ''} onChange={(e) => set('phone', e.target.value)} placeholder="10-digit mobile number" className={input} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Address Line 1 *</label>
          <input required value={value.line1 || ''} onChange={(e) => set('line1', e.target.value)} placeholder="House / flat no., street, area" className={input} />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Address Line 2 (optional)</label>
          <input value={value.line2 || ''} onChange={(e) => set('line2', e.target.value)} placeholder="Landmark, apartment, floor" className={input} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">City *</label>
          <input required value={value.city || ''} onChange={(e) => set('city', e.target.value)} placeholder="City" className={input} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">State *</label>
          <input required value={value.state || ''} onChange={(e) => set('state', e.target.value)} placeholder="State" className={input} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Pincode *</label>
          <input required pattern="[0-9]{6}" maxLength={6} value={value.pincode || ''} onChange={(e) => set('pincode', e.target.value.replace(/\D/g, ''))} placeholder="6-digit pincode" className={input} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-cocoa">Landmark (optional)</label>
          <input value={value.landmark || ''} onChange={(e) => set('landmark', e.target.value)} placeholder="Nearby landmark" className={input} />
        </div>
      </div>

      {savedAddresses.length === 0 && (
        <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs text-cocoa-light">
          <input type="checkbox" className="accent-rosegold" defaultChecked /> Save this address to my account
        </label>
      )}
    </div>
  );
}

export { emptyAddress };

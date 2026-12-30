import { CreditCard, Banknote, ShieldCheck, Lock } from 'lucide-react';

export default function PaymentSelector({ method, onChange, razorpayEnabled }) {
  const methods = [
    {
      id: 'razorpay',
      title: 'Pay Online (Razorpay)',
      description: 'UPI, Credit / Debit Card, Net Banking & Wallets',
      icon: CreditCard,
      disabled: !razorpayEnabled,
      badge: razorpayEnabled ? 'Secure & Instant' : 'Configure Razorpay keys',
    },
    {
      id: 'cod',
      title: 'Cash on Delivery',
      description: 'Pay with cash or UPI when your order arrives',
      icon: Banknote,
      disabled: false,
      badge: 'Available',
    },
  ];

  return (
    <div className="rounded-2xl border border-blush-100 bg-white p-6 shadow-card">
      <div className="mb-5 flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-rosegold" />
        <h2 className="font-display text-xl text-cocoa">Payment Method</h2>
      </div>
      <div className="space-y-3">
        {methods.map(({ id, title, description, icon: Icon, disabled, badge }) => (
          <label
            key={id}
            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
              method === id ? 'border-rosegold bg-blush-50/60' : 'border-blush-100 hover:border-rosegold/50'
            } ${disabled ? 'cursor-not-allowed opacity-55' : ''}`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value={id}
              checked={method === id}
              disabled={disabled}
              onChange={() => onChange(id)}
              className="mt-1 accent-rosegold"
            />
            <Icon className="mt-0.5 h-5 w-5 shrink-0 text-rosegold" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-cocoa">{title}</p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-rosegold">
                  {badge}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-cocoa-muted">{description}</p>
            </div>
          </label>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-[11px] text-cocoa-muted">
        <ShieldCheck className="h-4 w-4 text-emerald-600" />
        <Lock className="h-3.5 w-3.5 text-emerald-600" />
        Payments are encrypted and verified securely on our server.
      </p>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { userService } from '../services/userService.js';
import { catalogService } from '../services/catalogService.js';
import { orderService } from '../services/orderService.js';
import { loadRazorpayScript } from '../utils/razorpay.js';
import { getErrorMessage } from '../utils/format.js';
import AddressForm, { emptyAddress } from '../components/checkout/AddressForm.jsx';
import PaymentSelector from '../components/checkout/PaymentSelector.jsx';
import CouponBox from '../components/cart/CouponBox.jsx';
import OrderSummary from '../components/cart/OrderSummary.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Loader from '../components/common/Loader.jsx';

export default function Checkout() {
  const { user, loading: authLoading } = useAuth();
  const { cart, loading: cartLoading, shippingConfig, clearCart, applyCoupon } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState(emptyAddress);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login?redirect=/checkout', { replace: true });
      return;
    }
    Promise.allSettled([userService.getProfile(), catalogService.getPaymentConfig()])
      .then(([profile, config]) => {
        if (profile.status === 'fulfilled') {
          const addresses = profile.value.user.addresses || [];
          setSavedAddresses(addresses);
          const def = addresses.find((a) => a.isDefault) || addresses[0];
          setAddress(def ? { ...def, _addressId: def._id } : { ...emptyAddress, fullName: profile.value.user.name || '', phone: profile.value.user.phone || '' });
        }
        if (config.status === 'fulfilled') {
          setRazorpayEnabled(Boolean(config.value.razorpayEnabled));
          if (config.value.razorpayEnabled) setPaymentMethod('razorpay');
        }
      })
      .finally(() => setLoadingProfile(false));
  }, [user, authLoading, navigate]);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError('');
    if (!cart.items.length) return toast.error('Your shopping bag is empty');

    const cleanAddress = {
      fullName: address.fullName?.trim(),
      phone: address.phone?.trim(),
      line1: address.line1?.trim(),
      line2: address.line2?.trim() || '',
      city: address.city?.trim(),
      state: address.state?.trim(),
      pincode: address.pincode?.trim(),
      landmark: address.landmark?.trim() || '',
    };

    const payload = {
      shippingAddress: cleanAddress,
      paymentMethod,
      couponCode: cart.couponCode || '',
    };

    setPlacing(true);
    try {
      if (paymentMethod === 'cod') {
        const data = await orderService.createOrder(payload);
        await clearCart();
        toast.success('Order placed successfully!');
        navigate(`/order-confirmation/${data.order._id}`, { replace: true });
        return;
      }

      const { razorpay, order } = await orderService.createRazorpayOrder(payload);
      await loadRazorpayScript();

      const confirmationPath = await new Promise((resolve, reject) => {
        const options = {
          key: razorpay.keyId,
          amount: razorpay.amount,
          currency: razorpay.currency,
          name: 'Glowora',
          description: `Order ${order.orderNumber}`,
          order_id: razorpay.orderId,
          prefill: {
            name: cleanAddress.fullName,
            email: user?.email || '',
            contact: cleanAddress.phone,
          },
          theme: { color: '#7B263A' },
          handler: async (response) => {
            try {
              await orderService.verifyRazorpayPayment({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: order._id,
              });
              await clearCart();
              resolve(`/order-confirmation/${order._id}`);
            } catch (err) {
              reject(err);
            }
          },
          modal: {
            ondismiss: () => reject(new Error('Payment window was closed before completion')),
          },
        };
        new window.Razorpay(options).open();
      });

      toast.success('Payment verified! Your order is confirmed.');
      navigate(confirmationPath, { replace: true });
    } catch (err) {
      const message = getErrorMessage(err, 'Unable to place order. Please try again.');
      setError(message);
      toast.error(message);
    } finally {
      setPlacing(false);
    }
  };

  if (authLoading || loadingProfile || cartLoading) return <Loader full message="Preparing your checkout..." />;

  if (!cart.items.length) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Your bag is empty"
          description="Add a few beauty favourites before heading to checkout."
          actionLabel="Explore Products"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <Link to="/cart" className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-cocoa-muted transition hover:text-rosegold">
          <ArrowLeft className="h-4 w-4" /> Back to Bag
        </Link>
        <h1 className="mt-3 font-display text-3xl text-cocoa sm:text-4xl">Secure Checkout</h1>
        <p className="mt-1 text-sm text-cocoa-muted">Just a few details and your glow is on its way.</p>
      </div>

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">Order could not be completed</p>
            <p className="mt-0.5 text-xs">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <AddressForm value={address} onChange={setAddress} savedAddresses={savedAddresses} />
          <PaymentSelector method={paymentMethod} onChange={setPaymentMethod} razorpayEnabled={razorpayEnabled} />
          <div className="flex items-center gap-2 rounded-2xl bg-blush-50/80 px-5 py-3 text-xs text-cocoa-light">
            <ShieldCheck className="h-4 w-4 text-rosegold" />
            Your personal details are encrypted and used only to fulfil your order.
          </div>
        </div>

        <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl border border-blush-100 bg-white p-5 shadow-card">
            <h3 className="mb-4 font-display text-lg text-cocoa">Your Items ({cart.itemCount})</h3>
            <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.product} className="flex items-center gap-3">
                  <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-blush-50">
                    <img src={item.image} alt="" className="h-full w-full object-cover" />
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-cocoa text-[9px] font-bold text-white">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-cocoa">{item.name}</p>
                    <p className="text-[10px] uppercase tracking-wider text-rosegold">{item.brand}</p>
                  </div>
                  <span className="text-xs font-semibold text-cocoa">₹{Math.round(item.itemTotal)}</span>
                </div>
              ))}
            </div>
          </div>

          <CouponBox cart={cart} onApply={applyCoupon} busy={placing} />

          <OrderSummary
            cart={cart}
            shippingConfig={shippingConfig}
            checkout
            actionLabel={placing ? 'Processing...' : paymentMethod === 'razorpay' ? `Pay ₹${Math.round(cart.total)}` : 'Place Order'}
            onAction={handlePlaceOrder}
            actionDisabled={placing}
          />
        </div>
      </form>
    </div>
  );
}

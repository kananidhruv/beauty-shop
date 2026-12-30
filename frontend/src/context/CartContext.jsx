import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext.jsx';
import { cartService } from '../services/cartService.js';
import { catalogService } from '../services/catalogService.js';
import { discountPercent } from '../utils/format.js';

const GUEST_CART_KEY = 'beauty_bliss_guest_cart';
const GUEST_COUPON_KEY = 'beauty_bliss_guest_coupon';
const CartContext = createContext(null);

const readStorage = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

const emptyCart = {
  items: [],
  subtotal: 0,
  discount: 0,
  deliveryCharges: 0,
  total: 0,
  couponCode: '',
  coupon: null,
  couponMessage: '',
  itemCount: 0,
};

export function CartProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [cart, setCart] = useState(emptyCart);
  const [loading, setLoading] = useState(true);
  const [shippingConfig, setShippingConfig] = useState({ freeDeliveryThreshold: 999, deliveryCharge: 79 });
  const shippingRef = useRef(shippingConfig);

  useEffect(() => {
    catalogService.getPaymentConfig().then((d) => {
      const cfg = {
        freeDeliveryThreshold: d.freeDeliveryThreshold ?? 999,
        deliveryCharge: d.deliveryCharge ?? 79,
      };
      shippingRef.current = cfg;
      setShippingConfig(cfg);
    }).catch(() => {});
  }, []);

  const buildGuestCart = useCallback((rawItems, couponCode = '', coupon = null, couponMessage = '') => {
    const items = (rawItems || []).map((i) => ({
      ...i,
      itemTotal: Math.round(Number(i.price) * Number(i.quantity) * 100) / 100,
    }));
    const subtotal = Math.round(items.reduce((s, i) => s + i.itemTotal, 0) * 100) / 100;
    const discount = coupon ? Math.min(coupon.discount || 0, subtotal) : 0;
    const cfg = shippingRef.current;
    const deliveryCharges =
      subtotal >= cfg.freeDeliveryThreshold || subtotal === 0 ? 0 : cfg.deliveryCharge;
    return {
      items,
      subtotal,
      discount,
      deliveryCharges,
      total: Math.round(Math.max(0, subtotal - discount) + deliveryCharges),
      couponCode,
      coupon,
      couponMessage,
      itemCount: items.reduce((s, i) => s + Number(i.quantity), 0),
    };
  }, []);

  const syncGuestCart = useCallback(async () => {
    const raw = readStorage(GUEST_CART_KEY, []);
    const storedCoupon = readStorage(GUEST_COUPON_KEY, { code: '', coupon: null, message: '' });
    if (raw.length) {
      try {
        const res = await catalogService.getProductsByIds(raw.map((i) => i.product));
        const byId = new Map(res.products.map((p) => [String(p._id), p]));
        const hydrated = raw
          .map((i) => {
            const p = byId.get(String(i.product));
            if (!p) return null;
            return {
              product: p._id,
              name: p.name,
              slug: p.slug,
              brand: p.brand,
              image: p.images[0],
              price: p.price,
              originalPrice: p.originalPrice,
              discountPercentage: p.discountPercentage ?? discountPercent(p.price, p.originalPrice),
              stock: p.stock,
              quantity: Math.min(i.quantity, Math.max(1, p.stock)),
              category: p.category,
            };
          })
          .filter(Boolean);
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(hydrated));
        setCart(buildGuestCart(hydrated, storedCoupon.code, storedCoupon.coupon, storedCoupon.message));
        return;
      } catch {
        // fall through to raw cart
      }
    }
    setCart(buildGuestCart(raw, storedCoupon.code, storedCoupon.coupon, storedCoupon.message));
  }, [buildGuestCart]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (user) {
        const data = await cartService.getCart();
        setCart(data.cart);
      } else {
        await syncGuestCart();
      }
    } catch (err) {
      console.error('Cart refresh failed', err);
    } finally {
      setLoading(false);
    }
  }, [user, syncGuestCart]);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        if (user) {
          const guestItems = readStorage(GUEST_CART_KEY, []);
          const guestCoupon = readStorage(GUEST_COUPON_KEY, { code: '' });
          if (guestItems.length) {
            await cartService.mergeCart(guestItems.map((i) => ({ productId: i.product, quantity: i.quantity })));
            localStorage.removeItem(GUEST_CART_KEY);
          }
          const data = await cartService.getCart();
          if (guestCoupon.code && !data.cart.couponCode) {
            try {
              const applied = await cartService.applyCoupon(guestCoupon.code);
              localStorage.removeItem(GUEST_COUPON_KEY);
              if (!cancelled) setCart(applied.cart);
              return;
            } catch {
              localStorage.removeItem(GUEST_COUPON_KEY);
            }
          } else {
            localStorage.removeItem(GUEST_COUPON_KEY);
          }
          if (!cancelled) setCart(data.cart);
        } else {
          if (!cancelled) await syncGuestCart();
        }
      } catch (err) {
        console.error('Cart init failed', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, [user, authLoading, syncGuestCart]);

  const persistGuest = (items, coupon = null) => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
    if (coupon !== null) localStorage.setItem(GUEST_COUPON_KEY, JSON.stringify(coupon));
  };

  const addItem = async (product, quantity = 1) => {
    if (user) {
      const data = await cartService.addToCart(product._id || product.product, quantity);
      setCart(data.cart);
      toast.success(data.message || 'Added to your bag');
      return data.cart;
    }
    const id = product._id || product.product;
    const raw = readStorage(GUEST_CART_KEY, []);
    const existing = raw.find((i) => String(i.product) === String(id));
    const maxStock = product.stock ?? 99;
    const desired = (existing?.quantity || 0) + quantity;
    if (desired > maxStock) {
      toast.error(`Only ${maxStock} units available`);
      return cart;
    }
    if (existing) existing.quantity = desired;
    else {
      raw.push({
        product: id,
        name: product.name,
        slug: product.slug,
        brand: product.brand,
        image: product.images?.[0] || product.image,
        price: product.price,
        originalPrice: product.originalPrice,
        discountPercentage: product.discountPercentage ?? discountPercent(product.price, product.originalPrice),
        stock: maxStock,
        quantity,
      });
    }
    const storedCoupon = readStorage(GUEST_COUPON_KEY, { code: '', coupon: null, message: '' });
    persistGuest(raw);
    const next = buildGuestCart(raw, storedCoupon.code, storedCoupon.coupon, storedCoupon.message);
    setCart(next);
    toast.success(`${product.name} added to your bag`);
    return next;
  };

  const updateQuantity = async (productId, quantity) => {
    if (user) {
      const data = await cartService.updateItem(productId, quantity);
      setCart(data.cart);
      return data.cart;
    }
    const raw = readStorage(GUEST_CART_KEY, []);
    const nextRaw = quantity <= 0
      ? raw.filter((i) => String(i.product) !== String(productId))
      : raw.map((i) => (String(i.product) === String(productId) ? { ...i, quantity } : i));
    const storedCoupon = readStorage(GUEST_COUPON_KEY, { code: '', coupon: null, message: '' });
    persistGuest(nextRaw);
    const next = buildGuestCart(nextRaw, storedCoupon.code, storedCoupon.coupon, storedCoupon.message);
    setCart(next);
    return next;
  };

  const removeItem = async (productId) => updateQuantity(productId, 0);

  const clearCart = async () => {
    if (user) await cartService.clearCart();
    localStorage.removeItem(GUEST_CART_KEY);
    localStorage.removeItem(GUEST_COUPON_KEY);
    setCart(emptyCart);
  };

  const applyCoupon = async (code) => {
    const clean = String(code || '').trim().toUpperCase();
    if (user) {
      const data = await cartService.applyCoupon(clean);
      setCart(data.cart);
      toast.success(data.message || (clean ? 'Coupon applied' : 'Coupon removed'));
      return data.cart;
    }
    if (!clean) {
      persistGuest(readStorage(GUEST_CART_KEY, []), { code: '', coupon: null, message: '' });
      setCart(buildGuestCart(readStorage(GUEST_CART_KEY, [])));
      toast.success('Coupon removed');
      return cart;
    }
    const data = await catalogService.validateCoupon(clean, cart.subtotal);
    const raw = readStorage(GUEST_CART_KEY, []);
    const coupon = { code: data.coupon.code, description: data.coupon.description, discount: data.discount };
    persistGuest(raw, { code: coupon.code, coupon, message: data.message });
    setCart(buildGuestCart(raw, coupon.code, coupon, data.message));
    toast.success(data.message);
    return cart;
  };

  const value = useMemo(
    () => ({ cart, loading, shippingConfig, refresh, addItem, updateQuantity, removeItem, clearCart, applyCoupon }),
    [cart, loading, shippingConfig, refresh]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
};

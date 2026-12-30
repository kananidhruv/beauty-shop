import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext.jsx';
import { wishlistService } from '../services/wishlistService.js';
import { catalogService } from '../services/catalogService.js';

const GUEST_WISHLIST_KEY = 'beauty_bliss_guest_wishlist';
const WishlistContext = createContext(null);

const readIds = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY)) || [];
  } catch {
    return [];
  }
};

export function WishlistProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const syncGuest = useCallback(async () => {
    const ids = readIds();
    if (!ids.length) {
      setProducts([]);
      return;
    }
    try {
      const data = await catalogService.getProductsByIds(ids);
      setProducts(data.products);
    } catch {
      setProducts([]);
    }
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (user) {
        const data = await wishlistService.getWishlist();
        setProducts(data.products);
      } else {
        await syncGuest();
      }
    } catch (err) {
      console.error('Wishlist refresh failed', err);
    } finally {
      setLoading(false);
    }
  }, [user, syncGuest]);

  useEffect(() => {
    if (authLoading) return;
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      try {
        if (user) {
          const guestIds = readIds();
          for (const id of guestIds) {
            await wishlistService.toggle(id);
          }
          if (guestIds.length) localStorage.removeItem(GUEST_WISHLIST_KEY);
          const data = await wishlistService.getWishlist();
          if (!cancelled) setProducts(data.products);
        } else if (!cancelled) {
          await syncGuest();
        }
      } catch (err) {
        console.error('Wishlist init failed', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => { cancelled = true; };
  }, [user, authLoading, syncGuest]);

  const ids = useMemo(() => products.map((p) => String(p._id)), [products]);
  const isWishlisted = (productId) => ids.includes(String(productId));

  const toggle = async (productId) => {
    const id = String(productId);
    const product = products.find((p) => String(p._id) === id);
    if (user) {
      const data = await wishlistService.toggle(id);
      if (data.inWishlist) {
        const detail = product || (await catalogService.getProductsByIds([id])).products[0];
        if (detail) setProducts((prev) => [...prev, detail]);
      } else {
        setProducts((prev) => prev.filter((p) => String(p._id) !== id));
      }
      toast.success(data.message);
      return data.inWishlist;
    }
    const current = readIds();
    const exists = current.includes(id);
    const next = exists ? current.filter((x) => x !== id) : [...current, id];
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
    if (exists) {
      setProducts((prev) => prev.filter((p) => String(p._id) !== id));
      toast.success('Removed from wishlist');
    } else {
      const detail = product || (await catalogService.getProductsByIds([id])).products[0];
      if (detail) setProducts((prev) => [...prev, detail]);
      toast.success('Added to wishlist');
    }
    return !exists;
  };

  const remove = async (productId) => {
    if (user) {
      await wishlistService.remove(productId);
      setProducts((prev) => prev.filter((p) => String(p._id) !== String(productId)));
      toast.success('Removed from wishlist');
      return;
    }
    const next = readIds().filter((x) => x !== String(productId));
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
    setProducts((prev) => prev.filter((p) => String(p._id) !== String(productId)));
  };

  return (
    <WishlistContext.Provider value={{ products, ids, loading, refresh, isWishlisted, toggle, remove }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
};

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Search, User, Heart, ShoppingBag, Menu, X, ChevronDown, LogOut,
  LayoutDashboard, Package, MapPin,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import { useCart } from '../../context/CartContext.jsx';
import { useWishlist } from '../../context/WishlistContext.jsx';
import { catalogService } from '../../services/catalogService.js';
import { formatINR } from '../../utils/format.js';
import AnnouncementBar from './AnnouncementBar.jsx';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'Makeup', to: '/shop?category=makeup' },
  { label: 'Skincare', to: '/shop?category=skincare' },
  { label: 'Fragrances', to: '/shop?category=fragrances' },
];

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { cart } = useCart();
  const { ids: wishlistIds } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
    setSearchOpen(false);
    setQuery('');
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onClick = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      return undefined;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const data = await catalogService.getProducts({ search: term, limit: 5 });
        setResults(data.products);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  const submitSearch = (e) => {
    e.preventDefault();
    const term = query.trim();
    if (!term) return navigate('/shop');
    navigate(`/shop?search=${encodeURIComponent(term)}`);
    setSearchOpen(false);
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/');
    } catch (err) {
      toast.error(err?.message || 'Logout failed');
    }
  };

  return (
    <header className="sticky top-0 z-40">
      <AnnouncementBar />
      <div
        className={`border-b border-blush-100/80 bg-cream/95 backdrop-blur-md transition-shadow ${
          scrolled ? 'shadow-card' : ''
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-100 lg:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <img src="/glowora-logo.png" alt="Glowora" className="h-12 w-auto object-contain sm:h-14" />
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-6 lg:flex">
            {navLinks.map((link) => {
              const active =
                link.to === '/'
                  ? location.pathname === '/'
                  : location.pathname + location.search === link.to;
              return (
                <Link
                  key={link.label}
                  to={link.to}
                  className={`relative py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition ${
                    active ? 'text-rosegold' : 'text-cocoa hover:text-rosegold'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-gold" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Search */}
            <div ref={searchRef} className="relative">
              <form onSubmit={submitSearch} className="flex items-center">
                <input
                  type="text"
                  value={query}
                  onFocus={() => setSearchOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  placeholder="Search beauty..."
                  aria-label="Search products"
                  className="w-9 rounded-full border border-transparent bg-transparent py-2 pl-2 text-xs text-cocoa outline-none transition-all placeholder:text-transparent focus:w-44 focus:border-blush-200 focus:bg-white focus:pl-4 sm:focus:w-56"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-100 hover:text-rosegold"
                >
                  <Search className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </button>
              </form>

              {searchOpen && query.trim().length >= 2 && (
                <div className="absolute right-0 top-12 z-50 w-80 overflow-hidden rounded-2xl border border-blush-100 bg-white shadow-soft animate-fade-up sm:w-96">
                  {searching && (
                    <p className="px-4 py-6 text-center text-xs text-cocoa-muted">Searching...</p>
                  )}
                  {!searching && results.length === 0 && (
                    <p className="px-4 py-6 text-center text-xs text-cocoa-muted">
                      No products found for “{query}”
                    </p>
                  )}
                  {!searching && results.length > 0 && (
                    <>
                      {results.map((p) => (
                        <Link
                          key={p._id}
                          to={`/product/${p.slug}`}
                          className="flex items-center gap-3 border-b border-blush-50 px-3 py-2.5 transition hover:bg-blush-50"
                        >
                          <img src={p.images[0]} alt="" className="h-12 w-10 rounded-lg object-cover" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-cocoa">{p.name}</p>
                            <p className="text-[10px] uppercase tracking-wider text-rosegold">{p.brand}</p>
                          </div>
                          <span className="text-xs font-bold text-cocoa">{formatINR(p.price)}</span>
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={submitSearch}
                        className="w-full bg-blush-50 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-rosegold hover:bg-blush-100"
                      >
                        See all results
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Account */}
            <div ref={accountRef} className="relative">
              <button
                type="button"
                onClick={() => (user ? setAccountOpen((v) => !v) : navigate('/login'))}
                className="flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-100 hover:text-rosegold"
                aria-label="Account"
                title={user ? user.name : 'Login / Register'}
              >
                <User className="h-[19px] w-[19px]" strokeWidth={1.8} />
              </button>
              {user && accountOpen && (
                <div className="absolute right-0 top-12 z-50 w-60 rounded-2xl border border-blush-100 bg-white p-2 shadow-soft animate-fade-up">
                  <div className="border-b border-blush-50 px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-cocoa">{user.name}</p>
                    <p className="truncate text-[11px] text-cocoa-muted">{user.email}</p>
                  </div>
                  <Link to="/profile" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-cocoa transition hover:bg-blush-50">
                    <User className="h-4 w-4 text-rosegold" /> My Profile
                  </Link>
                  <Link to="/profile?tab=orders" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-cocoa transition hover:bg-blush-50">
                    <Package className="h-4 w-4 text-rosegold" /> My Orders
                  </Link>
                  <Link to="/profile?tab=addresses" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs text-cocoa transition hover:bg-blush-50">
                    <MapPin className="h-4 w-4 text-rosegold" /> Saved Addresses
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-rosegold transition hover:bg-blush-50">
                      <LayoutDashboard className="h-4 w-4" /> Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs text-cocoa transition hover:bg-blush-50"
                  >
                    <LogOut className="h-4 w-4 text-rosegold" /> Logout
                  </button>
                </div>
              )}
            </div>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-cocoa transition hover:bg-blush-100 hover:text-rosegold"
              aria-label="Wishlist"
            >
              <Heart className="h-[19px] w-[19px]" strokeWidth={1.8} />
              {wishlistIds.length > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[9px] font-bold text-cocoa">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative flex h-10 items-center gap-2 rounded-full bg-cocoa px-3 text-white transition hover:bg-rosegold sm:px-4"
              aria-label="Shopping bag"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.8} />
              <span className="hidden text-xs font-semibold sm:inline">Bag</span>
              {cart.itemCount > 0 && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-blush-100 px-1 text-[10px] font-bold text-cocoa">
                  {cart.itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-blush-100 bg-cream px-4 py-4 lg:hidden animate-slide-in">
            <nav className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.to}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-cocoa transition hover:bg-blush-100"
                >
                  {link.label}
                </Link>
              ))}
              {user && (
                <>
                  <Link to="/profile" className="rounded-xl px-3 py-2.5 text-sm font-medium text-cocoa hover:bg-blush-100">
                    My Profile &amp; Orders
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-rosegold hover:bg-blush-100">
                      Admin Dashboard
                    </Link>
                  )}
                  <button type="button" onClick={handleLogout} className="rounded-xl px-3 py-2.5 text-left text-sm text-cocoa hover:bg-blush-100">
                    Logout
                  </button>
                </>
              )}
              {!user && (
                <Link to="/login" className="rounded-xl px-3 py-2.5 text-sm font-semibold text-rosegold hover:bg-blush-100">
                  Login / Create Account
                </Link>
              )}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

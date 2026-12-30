import { Link } from 'react-router-dom';
import {
  Instagram, Facebook, Twitter, Youtube, Mail, Phone, MapPin,
  ShieldCheck, CreditCard, Truck,
} from 'lucide-react';

const categories = [
  ['Makeup', '/shop?category=makeup'],
  ['Skincare', '/shop?category=skincare'],
  ['Haircare', '/shop?category=haircare'],
  ['Fragrances', '/shop?category=fragrances'],
  ['Lipsticks', '/shop?category=lipsticks'],
  ['Serums', '/shop?category=serums'],
];

export default function Footer() {
  return (
    <footer className="bg-cocoa text-blush-100">
      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="flex items-center gap-3">
            <Truck className="h-6 w-6 text-gold" strokeWidth={1.5} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Free Delivery</p>
              <p className="text-xs text-blush-200/70">On all orders above ₹999</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-6 w-6 text-gold" strokeWidth={1.5} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">100% Authentic</p>
              <p className="text-xs text-blush-200/70">Curated clean &amp; cruelty-free brands</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <CreditCard className="h-6 w-6 text-gold" strokeWidth={1.5} />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white">Secure Payments</p>
              <p className="text-xs text-blush-200/70">Razorpay, UPI, Cards &amp; COD</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="inline-flex items-center rounded-2xl bg-cream px-3 py-1.5">
            <img src="/glowora-logo.png" alt="Glowora" className="h-12 w-auto object-contain" />
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-blush-200/70">
            A curated luxury beauty destination celebrating confident, conscious radiance. Discover
            clean formulations and iconic colour made for every ritual.
          </p>
          <div className="mt-6 flex items-center gap-2.5">
            {[
              { Icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
              { Icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
              { Icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
              { Icon: Youtube, href: 'https://youtube.com', label: 'YouTube' },
            ].map(({ Icon, href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-blush-100 transition hover:border-gold hover:bg-gold hover:text-cocoa"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Shop Categories</h4>
          <ul className="mt-5 space-y-2.5 text-sm text-blush-200/70">
            {categories.map(([label, to]) => (
              <li key={label}>
                <Link to={to} className="transition hover:text-gold">{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Customer Care</h4>
          <ul className="mt-5 space-y-2.5 text-sm text-blush-200/70">
            <li><Link to="/track" className="transition hover:text-gold">Track Your Order</Link></li>
            <li><Link to="/shop" className="transition hover:text-gold">Shop All Products</Link></li>
            <li><Link to="/profile?tab=addresses" className="transition hover:text-gold">Saved Addresses</Link></li>
            <li><Link to="/cart" className="transition hover:text-gold">Shopping Bag</Link></li>
            <li><Link to="/admin" className="transition hover:text-gold">Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-white">Get In Touch</h4>
          <ul className="mt-5 space-y-3 text-sm text-blush-200/70">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
              <span>42 Rose Garden Lane, Bandra West, Mumbai, Maharashtra 400050</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4 w-4 shrink-0 text-gold" />
              <a href="tel:+919876543210" className="transition hover:text-white">+91 98765 43210</a>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4 w-4 shrink-0 text-gold" />
              <a href="mailto:hello@glowora.in" className="transition hover:text-white">hello@glowora.in</a>
            </li>
          </ul>
          <p className="mt-5 text-xs text-blush-200/50">Mon – Sat, 10:00 AM – 7:00 PM IST</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-xs text-blush-200/50 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Glowora. All rights reserved.</p>
          <p>Crafted with care for clean, conscious beauty.</p>
        </div>
      </div>
    </footer>
  );
}

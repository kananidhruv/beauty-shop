import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Copy, Check, Tag, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { catalogService } from '../../services/catalogService.js';
import { formatINR, formatDate } from '../../utils/format.js';
import SectionHeader from '../common/SectionHeader.jsx';

export default function OffersSection() {
  const [banners, setBanners] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [copied, setCopied] = useState('');

  useEffect(() => {
    Promise.allSettled([
      catalogService.getBanners('promo'),
      catalogService.getPublicCoupons(),
    ]).then(([b, c]) => {
      if (b.status === 'fulfilled') setBanners(b.value.banners);
      if (c.status === 'fulfilled') setCoupons(c.value.coupons);
    });
  }, []);

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      toast.success(`Copied ${code} — apply it in your bag!`);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      toast.error('Unable to copy, please select the code manually');
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Exclusive Rewards"
        title="Special Offers & Discounts"
        subtitle="A little extra glow, on us. Save on your favourite beauty rituals with these limited-time codes."
        linkTo="/cart"
        linkLabel="Apply in Bag"
      />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Promo banner */}
        <div className="relative overflow-hidden rounded-3xl bg-cocoa lg:col-span-2">
          {banners[0]?.image && (
            <img
              src={banners[0].image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-35"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-cocoa via-cocoa/70 to-cocoa/20" />
          <div className="relative flex h-full min-h-[280px] flex-col justify-end p-7 text-white">
            <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur">
              <Sparkles className="h-3 w-3 text-rosegold" /> {banners[0]?.badge || 'Limited Edition'}
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-rosegold">
              {banners[0]?.subtitle || 'SIGNATURE FRAGRANCES'}
            </p>
            <h3 className="mt-2 font-display text-3xl leading-tight">
              {banners[0]?.title || 'A Scent To Remember'}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-blush-100/80">
              {banners[0]?.description || 'Discover rose, oud and warm amber blends made for unforgettable moments.'}
            </p>
            <Link
              to={banners[0]?.ctaLink || '/shop?category=fragrances'}
              className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa transition hover:bg-rosegold hover:text-white"
            >
              {banners[0]?.ctaText || 'Shop Fragrances'} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Coupons */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-3">
          {coupons.slice(0, 4).map((c) => (
            <div
              key={c._id}
              className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-blush-100 bg-gradient-to-br from-white to-blush-50/70 p-5 shadow-card"
            >
              <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-blush-100/70" />
              <div className="relative">
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-100 text-rosegold">
                    <Tag className="h-4 w-4" />
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-cocoa-muted">
                    Min {formatINR(c.minOrderAmount)}
                  </span>
                </div>
                <h4 className="mt-3 font-display text-xl text-cocoa">
                  {c.discountType === 'percentage'
                    ? `${c.discountValue}% OFF`
                    : `${formatINR(c.discountValue)} OFF`}
                </h4>
                <p className="mt-1 text-xs text-cocoa-muted">{c.description}</p>
              </div>
              <div className="relative mt-5 flex items-center justify-between gap-2 border-t border-dashed border-rosegold/30 pt-4">
                <div>
                  <p className="text-xs font-bold tracking-[0.16em] text-cocoa">{c.code}</p>
                  <p className="text-[10px] text-cocoa-muted">Valid till {formatDate(c.expiresAt)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => copyCode(c.code)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rosegold/40 bg-white px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-rosegold transition hover:bg-rosegold hover:text-white"
                >
                  {copied === c.code ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied === c.code ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

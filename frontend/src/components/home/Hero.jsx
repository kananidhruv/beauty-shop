import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { catalogService } from '../../services/catalogService.js';

const fallbackBanners = [
  {
    _id: 'fallback-1',
    badge: 'NEW SEASON',
    subtitle: 'THE LUXURY BEAUTY EDIT',
    title: 'Radiance, Redefined',
    description: 'Clean, conscious formulas and iconic colour — curated for the glow that is uniquely yours.',
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85',
    ctaText: 'Shop Now',
    ctaLink: '/shop',
  },
];

export default function Hero() {
  const [banners, setBanners] = useState(fallbackBanners);
  const [active, setActive] = useState(0);

  useEffect(() => {
    catalogService.getBanners('hero')
      .then((d) => {
        if (d.banners?.length) setBanners(d.banners);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (banners.length <= 1) return undefined;
    const timer = setInterval(() => setActive((i) => (i + 1) % banners.length), 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const banner = banners[active] || banners[0];

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-blush-50 via-cream to-blush-100/60">
      <div className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blush-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-0 h-96 w-96 rounded-full bg-rosegold/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 md:py-20 lg:gap-16 lg:px-8">
        <div key={banner._id} className="animate-fade-up">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/70 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-cocoa">
            <Sparkles className="h-3.5 w-3.5 text-gold-dark" />
            {banner.badge || 'CURATED FOR YOU'}
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-cocoa-muted">
            {banner.subtitle}
          </p>
          <h1 className="mt-3 font-display text-5xl font-medium leading-[1.08] tracking-tight text-cocoa sm:text-6xl lg:text-[68px]">
            {banner.title.split(' ').slice(0, -1).join(' ')}{' '}
            <em className="text-rosegold">{banner.title.split(' ').slice(-1)}</em>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-cocoa-light sm:text-base">
            {banner.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to={banner.ctaLink || '/shop'}
              className="group inline-flex items-center gap-3 rounded-full bg-cocoa px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white shadow-glow transition hover:bg-rosegold"
            >
              {banner.ctaText || 'Shop Now'}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to="/shop?sort=best-selling"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-cocoa transition hover:text-rosegold"
            >
              Best Sellers <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-10 flex items-center gap-6 border-t border-rosegold/20 pt-6">
            <div>
              <p className="font-display text-2xl text-cocoa">10K+</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-cocoa-muted">Happy Customers</p>
            </div>
            <div className="h-8 w-px bg-rosegold/25" />
            <div>
              <p className="font-display text-2xl text-cocoa">100%</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-cocoa-muted">Authentic Products</p>
            </div>
            <div className="h-8 w-px bg-rosegold/25" />
            <div>
              <p className="font-display text-2xl text-cocoa">4.9★</p>
              <p className="text-[10px] uppercase tracking-[0.16em] text-cocoa-muted">Average Rating</p>
            </div>
          </div>
        </div>

        <div key={`img-${banner._id}`} className="relative animate-fade-up">
          <div className="relative mx-auto max-w-md">
            <div className="absolute -inset-4 rounded-[2.5rem] border border-gold/40" />
            <div className="overflow-hidden rounded-[2rem] bg-blush-100 shadow-2xl">
              <img
                src={banner.image}
                alt={banner.title}
                className="aspect-[4/5] w-full object-cover transition-transform duration-1000 hover:scale-105"
              />
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-2xl border border-blush-100 bg-white/95 px-5 py-3.5 shadow-soft backdrop-blur">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rosegold">Clean Beauty</p>
              <p className="mt-0.5 font-display text-base text-cocoa">Made for your glow</p>
            </div>
            <div className="absolute -right-3 top-8 rounded-full bg-gold px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cocoa shadow-soft">
              Up to 30% Off
            </div>
          </div>
        </div>
      </div>

      {banners.length > 1 && (
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-4 pb-8 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            {banners.map((b, i) => (
              <button
                key={b._id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all ${
                  i === active ? 'w-8 bg-gold' : 'w-2 bg-gold/40 hover:bg-gold/70'
                }`}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActive((i) => (i - 1 + banners.length) % banners.length)}
              aria-label="Previous slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-rosegold/30 bg-white/70 text-cocoa transition hover:bg-rosegold hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActive((i) => (i + 1) % banners.length)}
              aria-label="Next slide"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-rosegold/30 bg-white/70 text-cocoa transition hover:bg-rosegold hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

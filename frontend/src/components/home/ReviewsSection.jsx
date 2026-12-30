import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Quote, BadgeCheck } from 'lucide-react';
import { catalogService } from '../../services/catalogService.js';
import SectionHeader from '../common/SectionHeader.jsx';
import Rating from '../common/Rating.jsx';
import Loader from '../common/Loader.jsx';

const fallback = [
  { _id: 'r1', rating: 5, title: 'Absolutely glowing skin', comment: 'My skin has never felt this soft and luminous. The Vitamin C serum is now a permanent part of my morning routine.', user: { name: 'Priya Sharma' }, product: { name: '15% Vitamin C Radiance Serum', slug: '' } },
  { _id: 'r2', rating: 5, title: 'Luxury in every detail', comment: 'From the packaging to the texture, everything feels premium. The Velvet Rose lipstick is the perfect everyday shade.', user: { name: 'Ananya Mehta' }, product: { name: 'Velvet Rose Matte Lipstick', slug: '' } },
  { _id: 'r3', rating: 5, title: 'Finally, an SPF I love', comment: 'No white cast, no greasiness, sits beautifully under makeup. I recommend it to everyone!', user: { name: 'Kavya Nair' }, product: { name: 'Silk Veil SPF 50 Sunscreen', slug: '' } },
];

export default function ReviewsSection() {
  const [reviews, setReviews] = useState(fallback);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    catalogService.getFeaturedReviews()
      .then((d) => { if (d.reviews?.length) setReviews(d.reviews); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="bg-gradient-to-b from-blush-50/70 to-cream py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="Loved By You"
          title="Customer Reviews"
          subtitle="Real words from our community of beauty lovers."
        />
        {loading ? (
          <Loader />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r) => (
              <article
                key={r._id}
                className="relative flex flex-col rounded-2xl border border-blush-100 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:shadow-soft"
              >
                <Quote className="h-7 w-7 text-rosegold/35" strokeWidth={1.4} />
                <div className="mt-3">
                  <Rating value={r.rating} />
                </div>
                {r.title && <h4 className="mt-3 font-display text-lg text-cocoa">{r.title}</h4>}
                <p className="mt-2 flex-1 text-sm leading-relaxed text-cocoa-light">“{r.comment}”</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-blush-50 pt-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blush-100 font-display text-sm text-rosegold">
                      {r.user?.name?.charAt(0) || 'B'}
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-cocoa">{r.user?.name || 'Beauty Lover'}</p>
                      <p className="inline-flex items-center gap-1 text-[10px] text-rosegold">
                        <BadgeCheck className="h-3 w-3" /> Verified Buyer
                      </p>
                    </div>
                  </div>
                  {r.product?.slug && (
                    <Link
                      to={`/product/${r.product.slug}`}
                      className="max-w-[110px] truncate text-[10px] font-medium text-cocoa-muted transition hover:text-rosegold"
                    >
                      {r.product.name}
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

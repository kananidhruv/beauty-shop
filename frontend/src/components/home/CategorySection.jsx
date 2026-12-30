import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { catalogService } from '../../services/catalogService.js';
import SectionHeader from '../common/SectionHeader.jsx';
import Loader from '../common/Loader.jsx';

export default function CategorySection() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    catalogService.getCategories()
      .then((d) => setCategories(d.categories))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeader
        eyebrow="Curated Collections"
        title="Shop by Category"
        subtitle="From everyday essentials to statement glam — find your next beauty obsession."
        linkTo="/shop"
        linkLabel="Explore All"
      />
      {loading ? (
        <Loader />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-5">
          {categories.map((cat) => (
            <Link
              key={cat._id}
              to={`/shop?category=${cat.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-blush-100 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
            >
              <div className="aspect-square overflow-hidden bg-blush-50">
                <img
                  src={cat.image}
                  alt={cat.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-cocoa/70 via-cocoa/10 to-transparent opacity-80 transition-opacity group-hover:opacity-95" />
              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg leading-tight">{cat.name}</h3>
                    <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-blush-100/80">
                      {cat.productCount} products
                    </p>
                  </div>
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 backdrop-blur transition group-hover:bg-rosegold">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

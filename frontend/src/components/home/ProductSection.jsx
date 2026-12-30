import { useEffect, useState } from 'react';
import { catalogService } from '../../services/catalogService.js';
import SectionHeader from '../common/SectionHeader.jsx';
import ProductCard from '../common/ProductCard.jsx';
import Loader from '../common/Loader.jsx';

export default function ProductSection({
  eyebrow,
  title,
  subtitle,
  query,
  linkTo,
  background = 'bg-white/60',
}) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    catalogService.getProducts({ ...query, limit: 8 })
      .then((d) => setProducts(d.products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [JSON.stringify(query)]);

  return (
    <section className={`${background} border-y border-blush-100/60 py-16`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader eyebrow={eyebrow} title={title} subtitle={subtitle} linkTo={linkTo} />
        {loading ? (
          <Loader />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {products.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

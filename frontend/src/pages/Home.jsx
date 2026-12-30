import Hero from '../components/home/Hero.jsx';
import CategorySection from '../components/home/CategorySection.jsx';
import ProductSection from '../components/home/ProductSection.jsx';
import OffersSection from '../components/home/OffersSection.jsx';
import ReviewsSection from '../components/home/ReviewsSection.jsx';
import NewsletterSection from '../components/home/NewsletterSection.jsx';
import InstagramGallery from '../components/home/InstagramGallery.jsx';
import { motion } from 'framer-motion';

const fadeIn = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.55 },
};

export default function Home() {
  return (
    <div>
      <Hero />
      <motion.div {...fadeIn}>
        <CategorySection />
      </motion.div>
      <motion.div {...fadeIn}>
        <ProductSection
          eyebrow="Most Loved"
          title="Best Selling Products"
          subtitle="Community favourites that keep finding their way back into our bags."
          query={{ bestSeller: 'true', sort: 'best-selling' }}
          linkTo="/shop?sort=best-selling"
          background="bg-white/60"
        />
      </motion.div>
      <motion.div {...fadeIn}>
        <ProductSection
          eyebrow="Fresh Arrivals"
          title="New Arrivals"
          subtitle="Newly landed formulas and shades to refresh your beauty shelf."
          query={{ newArrival: 'true', sort: 'newest' }}
          linkTo="/shop?sort=newest"
          background="bg-cream"
        />
      </motion.div>
      <motion.div {...fadeIn}>
        <ProductSection
          eyebrow="In The Spotlight"
          title="Trending Beauty Products"
          subtitle="What everyone is talking about this season."
          query={{ trending: 'true', sort: 'top-rated' }}
          linkTo="/shop?sort=top-rated"
          background="bg-white/60"
        />
      </motion.div>
      <motion.div {...fadeIn}>
        <OffersSection />
      </motion.div>
      <motion.div {...fadeIn}>
        <ReviewsSection />
      </motion.div>
      <motion.div {...fadeIn}>
        <NewsletterSection />
      </motion.div>
      <motion.div {...fadeIn}>
        <InstagramGallery />
      </motion.div>
    </div>
  );
}

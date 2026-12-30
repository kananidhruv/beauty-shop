import { Instagram } from 'lucide-react';
import SectionHeader from '../common/SectionHeader.jsx';

const photos = [
  { id: '1519869325930-281384150729', alt: 'Beauty essentials flatlay' },
  { id: '1487412947147-5cebf100ffc2', alt: 'Glam makeup look' },
  { id: '1596704017254-9b121068fb31', alt: 'Cosmetics collection' },
  { id: '1616683693504-3ea7e9ad6fec', alt: 'Skincare bottles' },
  { id: '1552693673-1bf958298935', alt: 'Beauty products' },
  { id: '1524504388940-b1c1722653e1', alt: 'Radiant beauty portrait' },
];

export default function InstagramGallery() {
  return (
    <section className="border-t border-blush-100 bg-white/70 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeader
          eyebrow="@glowora"
          title="The Glowora Gallery"
          subtitle="Tag us #GloworaGlow to be featured in our community."
          linkTo="https://instagram.com"
          linkLabel="Follow on Instagram"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {photos.map((p) => (
            <a
              key={p.id}
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="group relative aspect-square overflow-hidden rounded-2xl bg-blush-50"
            >
              <img
                src={`https://images.unsplash.com/photo-${p.id}?auto=format&fit=crop&w=500&q=80`}
                alt={p.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 flex items-center justify-center bg-cocoa/45 opacity-0 transition-opacity group-hover:opacity-100">
                <Instagram className="h-7 w-7 text-white" strokeWidth={1.5} />
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

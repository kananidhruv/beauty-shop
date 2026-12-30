import { useState } from 'react';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

export default function ProductGallery({ images = [], name = '' }) {
  const [active, setActive] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const safe = images.length ? images : [''];

  const prev = () => setActive((i) => (i - 1 + safe.length) % safe.length);
  const next = () => setActive((i) => (i + 1) % safe.length);

  return (
    <div className="space-y-4">
      <div
        className="group relative aspect-[4/5] overflow-hidden rounded-3xl border border-blush-100 bg-blush-50 shadow-card"
        onMouseEnter={() => setZoomed(true)}
        onMouseLeave={() => setZoomed(false)}
      >
        <img
          src={safe[active]}
          alt={`${name} - view ${active + 1}`}
          className={`h-full w-full object-cover transition-transform duration-500 ${zoomed ? 'scale-125' : 'scale-100'}`}
        />
        <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1.5 text-[10px] font-medium text-cocoa backdrop-blur">
          <ZoomIn className="h-3 w-3" /> Hover to zoom
        </span>
        {safe.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-cocoa shadow-sm transition hover:bg-rosegold hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-cocoa shadow-sm transition hover:bg-rosegold hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {safe.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {safe.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              className={`h-20 w-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                i === active ? 'border-rosegold shadow-soft' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

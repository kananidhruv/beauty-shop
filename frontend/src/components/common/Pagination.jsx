import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page = 1, pages = 1, onChange }) {
  if (pages <= 1) return null;
  const items = [];
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) items.push(p);
    else if (items[items.length - 1] !== '...') items.push('...');
  }
  return (
    <div className="mt-10 flex items-center justify-center gap-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-blush-100 bg-white text-cocoa transition hover:border-rosegold hover:text-rosegold disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>
      {items.map((item, i) =>
        item === '...' ? (
          <span key={`dot-${i}`} className="px-2 text-cocoa-muted">…</span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            className={`h-10 w-10 rounded-full text-sm font-medium transition ${
              item === page
                ? 'bg-cocoa text-white shadow-soft'
                : 'border border-blush-100 bg-white text-cocoa hover:border-rosegold hover:text-rosegold'
            }`}
          >
            {item}
          </button>
        )
      )}
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-blush-100 bg-white text-cocoa transition hover:border-rosegold hover:text-rosegold disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

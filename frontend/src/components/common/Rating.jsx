import { Star } from 'lucide-react';

export default function Rating({ value = 0, count, size = 'sm', showValue = false }) {
  const starSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={`${starSize} ${n <= Math.round(value) ? 'fill-gold text-gold' : 'fill-blush-100 text-blush-200'}`}
            strokeWidth={1.5}
          />
        ))}
      </div>
      {showValue && <span className="text-xs font-semibold text-cocoa">{Number(value).toFixed(1)}</span>}
      {count !== undefined && <span className="text-xs text-cocoa-muted">({count})</span>}
    </div>
  );
}

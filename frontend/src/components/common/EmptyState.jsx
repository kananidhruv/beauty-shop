import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Sparkles,
  title = 'Nothing here yet',
  description = '',
  actionLabel,
  actionTo,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-blush-100 bg-white/70 px-6 py-16 text-center shadow-card">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-blush-100 text-rosegold">
        <Icon className="h-7 w-7" strokeWidth={1.6} />
      </div>
      <h3 className="font-display text-2xl text-cocoa">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-cocoa-muted">{description}</p>}
      {actionTo && (
        <Link
          to={actionTo}
          className="mt-6 rounded-full bg-cocoa px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-rosegold"
        >
          {actionLabel}
        </Link>
      )}
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 rounded-full bg-cocoa px-7 py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-rosegold"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

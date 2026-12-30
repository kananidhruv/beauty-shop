import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeader({ eyebrow, title, subtitle, linkTo, linkLabel = 'View All' }) {
  return (
    <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow && (
          <span className="mb-2 inline-block text-[11px] font-semibold uppercase tracking-[0.28em] text-rosegold">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-3xl font-medium tracking-tight text-cocoa sm:text-4xl">
          {title}
        </h2>
        {subtitle && <p className="mt-2 max-w-xl text-sm text-cocoa-muted">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link
          to={linkTo}
          className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-cocoa transition hover:text-rosegold"
        >
          {linkLabel}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}

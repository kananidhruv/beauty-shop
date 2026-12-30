import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-cream px-4 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush-100 text-rosegold">
        <Sparkles className="h-7 w-7" />
      </span>
      <p className="mt-6 font-display text-7xl text-blush-200">404</p>
      <h1 className="mt-2 font-display text-3xl text-cocoa">This page went missing</h1>
      <p className="mt-3 max-w-md text-sm text-cocoa-muted">
        The page you are looking for may have moved or does not exist. Let’s get you back to something beautiful.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-full bg-cocoa px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Home
      </Link>
    </div>
  );
}

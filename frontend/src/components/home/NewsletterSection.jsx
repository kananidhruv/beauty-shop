import { useState } from 'react';
import { ArrowRight, Mail, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { catalogService } from '../../services/catalogService.js';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await catalogService.subscribeNewsletter(email);
      toast.success(data.message || 'Subscribed successfully!');
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      toast.error(err?.message || 'Unable to subscribe right now');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-blush-100 via-blush-50 to-rosegold/25 px-6 py-12 sm:px-12 lg:px-16">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full border border-rosegold/20" />
        <div className="pointer-events-none absolute -bottom-16 right-20 h-64 w-64 rounded-full border border-rosegold/15" />
        <div className="relative grid items-center gap-8 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-rosegold">
              <Sparkles className="h-3.5 w-3.5" /> The Glowora Journal
            </span>
            <h2 className="mt-3 font-display text-3xl leading-tight text-cocoa sm:text-4xl">
              Glow-worthy notes, <em className="text-rosegold">delivered.</em>
            </h2>
            <p className="mt-3 max-w-md text-sm text-cocoa-light">
              Be the first to discover new launches, clean-beauty rituals, exclusive offers and
              a little extra delight in your inbox.
            </p>
          </div>

          <div>
            {subscribed ? (
              <div className="flex items-center gap-3 rounded-2xl bg-white/85 px-5 py-4 shadow-card">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush-100 text-rosegold">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-cocoa">You're on the list!</p>
                  <p className="text-xs text-cocoa-muted">Watch your inbox for beauty goodness.</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address for newsletter"
                  className="flex-1 rounded-full border border-rosegold/25 bg-white/90 px-5 py-3.5 text-sm text-cocoa outline-none transition placeholder:text-cocoa-muted focus:border-rosegold focus:ring-2 focus:ring-rosegold/15"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-cocoa px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-rosegold disabled:opacity-60"
                >
                  {submitting ? 'Joining...' : 'Subscribe'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
            <p className="mt-3 text-[11px] text-cocoa-muted">
              No spam, only pretty things. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

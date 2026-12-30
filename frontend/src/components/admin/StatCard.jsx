import { ArrowUpRight } from 'lucide-react';

export default function StatCard({ label, value, sublabel, icon: Icon, accent = 'rosegold' }) {
  const accents = {
    rosegold: 'bg-blush-100 text-rosegold',
    cocoa: 'bg-cocoa/10 text-cocoa',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  return (
    <div className="rounded-2xl border border-blush-100 bg-white p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accents[accent] || accents.rosegold}`}>
          <Icon className="h-5 w-5" strokeWidth={1.7} />
        </div>
        <ArrowUpRight className="h-4 w-4 text-cocoa-muted/50" />
      </div>
      <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-cocoa-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold text-cocoa">{value}</p>
      {sublabel && <p className="mt-1 text-xs text-cocoa-muted">{sublabel}</p>}
    </div>
  );
}

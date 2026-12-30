export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-[calc(100vh-72px)] bg-cream lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-cocoa lg:block">
        <img
          src="https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1200&q=85"
          alt="Glowora cosmetics"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-cocoa via-cocoa/60 to-cocoa/20" />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <div className="inline-flex items-center self-start rounded-2xl bg-cream px-3 py-1.5">
            <img src="/glowora-logo.png" alt="Glowora" className="h-14 w-auto object-contain" />
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold">
              THE LUXURY BEAUTY EDIT
            </p>
            <h2 className="mt-4 font-display text-5xl leading-tight">
              Your glow <em className="text-gold">journey</em> starts here.
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-blush-100/80">
              Join our community for curated clean beauty, early access to new launches and
              thoughtful rewards made just for you.
            </p>
          </div>
          <p className="text-xs text-blush-200/60">Cruelty-free · Authentic · Thoughtfully Curated</p>
        </div>
      </div>

      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md animate-fade-up">
          <div className="mb-8 text-center lg:text-left">
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-rosegold">
              Glowora Account
            </span>
            <h1 className="mt-2 font-display text-3xl text-cocoa sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2 text-sm text-cocoa-muted">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

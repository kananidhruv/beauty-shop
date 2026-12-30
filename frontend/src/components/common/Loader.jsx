export function Spinner({ size = 'md' }) {
  const dims = { sm: 'h-4 w-4 border-2', md: 'h-8 w-8 border-[3px]', lg: 'h-12 w-12 border-4' }[size];
  return <span className={`inline-block ${dims} animate-spin rounded-full border-blush-100 border-t-rosegold`} role="status" aria-label="Loading" />;
}

export default function Loader({ message = 'Loading...', full = false }) {
  if (!full) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-cocoa-muted">
        <Spinner size="lg" />
        <p className="text-sm tracking-wide">{message}</p>
      </div>
    );
  }
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 text-cocoa-muted">
      <Spinner size="lg" />
      <p className="text-sm tracking-wide">{message}</p>
    </div>
  );
}

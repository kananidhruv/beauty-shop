export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl text-cocoa">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-cocoa-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

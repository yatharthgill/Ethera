export function EmptyState({ title, description, action }) {
  return (
    <div className="panel page-grid flex min-h-56 flex-col items-start justify-center gap-4 p-8">
      <div className="inline-flex rounded-full bg-white/90 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-tide">
        Nothing here yet
      </div>
      <div>
        <h3 className="text-2xl font-bold text-ink">{title}</h3>
        <p className="mt-2 max-w-xl text-sm text-slate-600">{description}</p>
      </div>
      {action}
    </div>
  );
}


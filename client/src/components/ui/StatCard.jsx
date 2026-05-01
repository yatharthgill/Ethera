export function StatCard({ label, value, accent, hint }) {
  return (
    <article className="panel p-6">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-medium text-slate-500">{label}</span>
        <span className={`h-3 w-3 rounded-full ${accent}`} />
      </div>
      <div className="text-4xl font-bold text-ink">{value}</div>
      {hint ? <p className="mt-2 text-sm text-slate-500">{hint}</p> : null}
    </article>
  );
}


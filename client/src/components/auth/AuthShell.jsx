export function AuthShell({ title, description, children, aside }) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-[1.1fr_0.9fr]">
      <section className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-lg">
          <div className="mb-8">
            <div className="mb-3 inline-flex rounded-full bg-tide/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-tide">
              Ethera PM
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-ink">{title}</h1>
            <p className="mt-3 text-sm text-slate-600">{description}</p>
          </div>
          <div className="panel p-6">{children}</div>
        </div>
      </section>

      <aside className="hidden min-h-screen bg-ink p-10 text-white lg:flex lg:flex-col lg:justify-between">
        {aside}
      </aside>
    </div>
  );
}


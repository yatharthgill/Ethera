import { Link } from "react-router-dom";

import { usePageTitle } from "../hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("Not Found");

  return (
    <div className="flex min-h-screen items-center justify-center px-6">
      <div className="panel max-w-xl p-8 text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.24em] text-tide">404</div>
        <h1 className="mt-4 text-4xl font-bold text-ink">Page not found</h1>
        <p className="mt-3 text-sm text-slate-600">
          The page you requested does not exist or you may not have access to it.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex rounded-2xl bg-ink px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}

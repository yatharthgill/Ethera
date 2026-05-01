import { Menu } from "lucide-react";
import { useState } from "react";
import { Outlet } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";
import { Sidebar } from "./Sidebar";

export function AppShell() {
  const { user } = useAuth();
  const [showSidebar, setShowSidebar] = useState(false);

  return (
    <div className="min-h-screen px-4 py-4 md:px-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl gap-4 lg:grid-cols-[280px_1fr]">
        <div className="hidden lg:block">
          <Sidebar user={user} />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <header className="panel flex items-center justify-between px-5 py-4 lg:hidden">
            <div>
              <div className="text-sm font-semibold uppercase tracking-[0.24em] text-tide">Ethera</div>
              <div className="text-lg font-bold text-ink">Project OS</div>
            </div>
            <button
              onClick={() => setShowSidebar((value) => !value)}
              className="rounded-2xl bg-slate-100 p-3 text-slate-700"
            >
              <Menu size={18} />
            </button>
          </header>

          {showSidebar ? (
            <div className="lg:hidden">
              <Sidebar user={user} />
            </div>
          ) : null}

          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

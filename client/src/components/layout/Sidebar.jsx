import { BriefcaseBusiness, ChartNoAxesCombined, CheckSquare, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useDispatch } from "react-redux";

import { logout } from "../../features/auth/authSlice";
import { cn } from "../../utils/cn";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: ChartNoAxesCombined },
  { to: "/projects", label: "Projects", icon: BriefcaseBusiness },
  { to: "/tasks", label: "My Tasks", icon: CheckSquare }
];

export function Sidebar({ user }) {
  const dispatch = useDispatch();

  return (
    <aside className="panel flex h-full flex-col gap-6 p-5">
      <div>
        <div className="inline-flex rounded-full bg-tide/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-tide">
          Ethera
        </div>
        <h2 className="mt-4 text-2xl font-bold text-ink">Project OS</h2>
        <p className="mt-2 text-sm text-slate-500">Plan, assign, and deliver work with clean ownership.</p>
      </div>

      <nav className="space-y-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition",
                isActive ? "bg-ink text-white" : "text-slate-600 hover:bg-slate-100"
              )
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto rounded-3xl bg-sand p-4">
        <div className="text-sm font-semibold text-ink">{user?.name || "Workspace member"}</div>
        <div className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">{user?.role || "Role"}</div>
        <button
          onClick={() => dispatch(logout())}
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-ember"
        >
          <LogOut size={16} />
          Sign out
        </button>
      </div>
    </aside>
  );
}


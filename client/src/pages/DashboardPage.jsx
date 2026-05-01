import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { EmptyState } from "../components/ui/EmptyState";
import { Loader } from "../components/ui/Loader";
import { PageHeader } from "../components/ui/PageHeader";
import { StatCard } from "../components/ui/StatCard";
import { StatusBadge } from "../components/ui/StatusBadge";
import { fetchDashboard } from "../features/dashboard/dashboardSlice";
import { usePageTitle } from "../hooks/usePageTitle";
import { formatDate, formatRelativeRole, isOverdue } from "../utils/format";

export function DashboardPage() {
  usePageTitle("Dashboard");

  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { overview, status, error } = useSelector((state) => state.dashboard);

  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  const assignedTasks =
    overview.assignedTasks ||
    overview.assignedToCurrentUser ||
    overview.tasksAssignedToUser ||
    [];

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title={`Welcome, ${user?.name?.split(" ")[0] || "teammate"}`}
        description={`You are signed in with ${formatRelativeRole(user?.role)}. Keep an eye on delivery pace, late work, and your active assignments.`}
      />

      {status === "loading" ? <Loader label="Loading dashboard..." /> : null}
      {error ? <div className="rounded-3xl bg-ember/10 px-5 py-4 text-sm text-ember">{error}</div> : null}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total tasks" value={overview.totalTasks || 0} accent="bg-ink" hint="Across your visible workspace" />
        <StatCard label="Completed" value={overview.completedTasks || 0} accent="bg-emerald-500" hint="Done and delivered" />
        <StatCard label="Pending" value={overview.pendingTasks || 0} accent="bg-amber-500" hint="Still in motion" />
        <StatCard label="Overdue" value={overview.overdueTasks || 0} accent="bg-ember" hint="Needs attention today" />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="panel p-6">
          <h2 className="text-xl font-bold text-ink">Assigned to you</h2>
          <p className="mt-2 text-sm text-slate-500">Your current commitments across projects.</p>

          <div className="mt-5 space-y-4">
            {assignedTasks.length ? (
              assignedTasks.map((task) => (
                <div key={task._id} className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold text-ink">{task.title}</div>
                      <div className="mt-1 text-sm text-slate-500">
                        {task.project?.name || "Project task"} • due {formatDate(task.dueDate)}
                      </div>
                    </div>
                    <StatusBadge status={task.status} />
                  </div>
                  {isOverdue(task) ? (
                    <div className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-ember">Overdue</div>
                  ) : null}
                </div>
              ))
            ) : (
              <EmptyState
                title="No assigned tasks"
                description="Once tasks are assigned to you, they will appear here with deadlines and progress."
              />
            )}
          </div>
        </div>

        <div className="panel bg-ink p-6 text-white">
          <div className="text-xs font-semibold uppercase tracking-[0.24em] text-white/70">Role snapshot</div>
          <h2 className="mt-3 text-3xl font-bold">{user?.role || "Member"}</h2>
          <p className="mt-3 text-sm text-white/75">
            Admins can create projects, manage members, and assign tasks. Members can focus on execution and update the status of their assigned work.
          </p>

          <div className="mt-6 grid gap-3">
            <div className="rounded-3xl bg-white/10 p-4">
              <div className="text-sm font-semibold">Projects you can see</div>
              <div className="mt-1 text-2xl font-bold">{overview.projectCount || overview.totalProjects || 0}</div>
            </div>
            <div className="rounded-3xl bg-white/10 p-4">
              <div className="text-sm font-semibold">Completion trend</div>
              <div className="mt-1 text-2xl font-bold">
                {overview.totalTasks ? Math.round(((overview.completedTasks || 0) / overview.totalTasks) * 100) : 0}%
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


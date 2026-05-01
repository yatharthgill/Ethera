import { Search } from "lucide-react";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Loader } from "../components/ui/Loader";
import { PageHeader } from "../components/ui/PageHeader";
import { StatusBadge } from "../components/ui/StatusBadge";
import { fetchTasks, setTaskFilters, updateTask } from "../features/tasks/tasksSlice";
import { usePageTitle } from "../hooks/usePageTitle";
import { taskStatuses } from "../utils/constants";
import { formatDate, isOverdue } from "../utils/format";

export function TasksPage() {
  usePageTitle("My Tasks");

  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, status, error, filters, mutationStatus } = useSelector((state) => state.tasks);

  useEffect(() => {
    dispatch(
      fetchTasks({
        assignedTo: user?._id,
        status: filters.status,
        q: filters.q
      })
    );
  }, [dispatch, filters.q, filters.status, user?._id]);

  const handleStatusChange = async (taskId, statusValue) => {
    await dispatch(updateTask({ id: taskId, payload: { status: statusValue } }));
    dispatch(
      fetchTasks({
        assignedTo: user?._id,
        status: filters.status,
        q: filters.q
      })
    );
  };

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="My tasks"
        title="Personal execution queue"
        description="Filter your tasks by status and keep late work visible."
      />

      <div className="panel flex flex-col gap-4 p-4 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            className="field pl-11"
            placeholder="Search tasks"
            value={filters.q}
            onChange={(event) => dispatch(setTaskFilters({ q: event.target.value }))}
          />
        </div>

        <select
          className="field md:max-w-56"
          value={filters.status}
          onChange={(event) => dispatch(setTaskFilters({ status: event.target.value }))}
        >
          <option value="">All statuses</option>
          {taskStatuses.map((statusValue) => (
            <option key={statusValue} value={statusValue}>
              {statusValue}
            </option>
          ))}
        </select>
      </div>

      {status === "loading" ? <Loader label="Loading tasks..." /> : null}
      {error ? <div className="rounded-3xl bg-ember/10 px-5 py-4 text-sm text-ember">{error}</div> : null}

      {items.length ? (
        <div className="space-y-4">
          {items.map((task) => (
            <article key={task._id} className="panel p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-xl font-bold text-ink">{task.title}</h2>
                    <StatusBadge status={task.status} />
                  </div>
                  <p className="mt-3 text-sm text-slate-600">{task.description || "No description added yet."}</p>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span>Project: {task.project?.name || task.project || "Unknown project"}</span>
                    <span>Due: {formatDate(task.dueDate)}</span>
                    {isOverdue(task) ? <span className="font-semibold text-ember">Overdue</span> : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    className="field min-w-44 py-2"
                    value={task.status}
                    onChange={(event) => handleStatusChange(task._id, event.target.value)}
                    disabled={mutationStatus === "loading"}
                  >
                    {taskStatuses.map((statusValue) => (
                      <option key={statusValue} value={statusValue}>
                        {statusValue}
                      </option>
                    ))}
                  </select>
                  <Button variant="secondary" onClick={() => handleStatusChange(task._id, "Completed")}>
                    Mark done
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No tasks match the current filters"
          description="Try a broader search or wait until new assignments land in your queue."
        />
      )}
    </section>
  );
}


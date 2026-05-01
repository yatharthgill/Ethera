import { CalendarClock, Pencil, Plus, UserPlus, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";

import { MemberModal } from "../components/projects/MemberModal";
import { ProjectModal } from "../components/projects/ProjectModal";
import { TaskModal } from "../components/tasks/TaskModal";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Loader } from "../components/ui/Loader";
import { PageHeader } from "../components/ui/PageHeader";
import { StatusBadge } from "../components/ui/StatusBadge";
import { deleteProject, fetchProjectById, updateProject, addProjectMembers } from "../features/projects/projectsSlice";
import { createTask, deleteTask, fetchTasks, updateTask } from "../features/tasks/tasksSlice";
import { fetchUsers } from "../features/users/usersSlice";
import { usePageTitle } from "../hooks/usePageTitle";
import { formatDate, isOverdue } from "../utils/format";

const statusColumns = ["Todo", "In Progress", "Completed"];

const formatMember = (member) => {
  if (typeof member === "string") {
    return { _id: member, name: member };
  }

  return member;
};

export function ProjectDetailsPage() {
  const { projectId } = useParams();
  usePageTitle("Project");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { selectedProject, detailsStatus, mutationStatus, error } = useSelector((state) => state.projects);
  const { items: tasks, status: tasksStatus, mutationStatus: taskMutationStatus } = useSelector((state) => state.tasks);
  const { items: users } = useSelector((state) => state.users);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  useEffect(() => {
    dispatch(fetchProjectById(projectId));
    dispatch(fetchTasks({ projectId }));
  }, [dispatch, projectId]);

  const project = selectedProject?._id === projectId ? selectedProject : null;
  const members = (project?.members || []).map(formatMember);
  const isAdmin = user?.role === "Admin";

  useEffect(() => {
    if (isAdmin) {
      dispatch(fetchUsers());
    }
  }, [dispatch, isAdmin]);

  const groupedTasks = useMemo(() => {
    return statusColumns.reduce((acc, status) => {
      acc[status] = tasks.filter((task) => task.status === status);
      return acc;
    }, {});
  }, [tasks]);

  const handleDeleteProject = async () => {
    const confirmed = window.confirm(`Delete "${project?.name}" and all associated tasks?`);

    if (!confirmed) {
      return;
    }

    await dispatch(deleteProject(projectId));
    navigate("/projects");
  };

  const handleTaskSubmit = async (payload) => {
    let result;

    if (editingTask?._id) {
      result = await dispatch(updateTask({ id: editingTask._id, payload }));
    } else {
      result = await dispatch(createTask(payload));
    }

    if (result.meta.requestStatus === "fulfilled") {
      setTaskModalOpen(false);
      setEditingTask(null);
      dispatch(fetchTasks({ projectId }));
      dispatch(fetchProjectById(projectId));
    }
  };

  const handleStatusUpdate = async (task, status) => {
    await dispatch(updateTask({ id: task._id, payload: { status } }));
    dispatch(fetchTasks({ projectId }));
  };

  const handleDeleteTask = async (taskId) => {
    const confirmed = window.confirm("Delete this task?");

    if (confirmed) {
      await dispatch(deleteTask(taskId));
    }
  };

  return (
    <section className="space-y-6">
      <div className="text-sm text-slate-500">
        <Link className="font-medium text-tide" to="/projects">
          Projects
        </Link>{" "}
        / {project?.name || "Project details"}
      </div>

      <PageHeader
        eyebrow="Project board"
        title={project?.name || "Loading project"}
        description={project?.description || "Track members, assignments, and delivery status for this project."}
        actions={
          isAdmin ? (
            <>
              <Button variant="secondary" onClick={() => setMemberModalOpen(true)}>
                <UserPlus className="mr-2" size={16} />
                Members
              </Button>
              <Button variant="secondary" onClick={() => setProjectModalOpen(true)}>
                <Pencil className="mr-2" size={16} />
                Edit project
              </Button>
              <Button onClick={() => setTaskModalOpen(true)}>
                <Plus className="mr-2" size={16} />
                New task
              </Button>
            </>
          ) : null
        }
      />

      {detailsStatus === "loading" || tasksStatus === "loading" ? <Loader label="Loading project board..." /> : null}
      {error ? <div className="rounded-3xl bg-ember/10 px-5 py-4 text-sm text-ember">{error}</div> : null}

      {project ? (
        <>
          <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="panel p-6">
              <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-tide">
                <Users size={16} />
                Team
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {members.length ? (
                  members.map((member) => (
                    <div key={member._id} className="rounded-2xl bg-slate-50 px-4 py-3">
                      <div className="font-semibold text-ink">{member.name || member.email || member._id}</div>
                      <div className="text-xs uppercase tracking-[0.18em] text-slate-500">
                        {member.email || "Project member"}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-sm text-slate-500">No members yet.</div>
                )}
              </div>
            </div>

            <div className="panel p-6">
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-tide">Control panel</div>
              <div className="mt-4 space-y-4 text-sm text-slate-600">
                <div>{tasks.length} visible tasks across the board.</div>
                <div>{members.length} active members assigned to this project.</div>
                <div>Members can only update the status of their assigned tasks.</div>
              </div>
              {isAdmin ? (
                <Button className="mt-6" variant="danger" onClick={handleDeleteProject}>
                  Delete project
                </Button>
              ) : null}
            </div>
          </div>

          {tasks.length ? (
            <div className="grid gap-4 xl:grid-cols-3">
              {statusColumns.map((status) => (
                <section key={status} className="panel p-4">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-lg font-bold text-ink">{status}</h2>
                    <div className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                      {groupedTasks[status].length}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {groupedTasks[status].map((task) => {
                      const assignee =
                        typeof task.assignedTo === "string" ? null : task.assignedTo;
                      const canUpdateOwnStatus =
                        user?.role === "Member" &&
                        (assignee?._id === user?._id || task.assignedTo === user?._id);

                      return (
                        <article key={task._id} className="rounded-3xl border border-slate-100 bg-slate-50/80 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <h3 className="font-semibold text-ink">{task.title}</h3>
                              <p className="mt-2 text-sm text-slate-600">
                                {task.description || "No task description yet."}
                              </p>
                            </div>
                            <StatusBadge status={task.status} />
                          </div>

                          <div className="mt-4 space-y-2 text-sm text-slate-500">
                            <div className="flex items-center gap-2">
                              <CalendarClock size={16} />
                              <span>Due {formatDate(task.dueDate)}</span>
                            </div>
                            <div>
                              Assigned to {assignee?.name || assignee?.email || task.assignedTo || "Unassigned"}
                            </div>
                            {isOverdue(task) ? (
                              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-ember">
                                Overdue
                              </div>
                            ) : null}
                          </div>

                          <div className="mt-4 flex flex-wrap gap-3">
                            {isAdmin ? (
                              <>
                                <Button
                                  variant="secondary"
                                  onClick={() => {
                                    setEditingTask(task);
                                    setTaskModalOpen(true);
                                  }}
                                >
                                  Edit
                                </Button>
                                <Button variant="danger" onClick={() => handleDeleteTask(task._id)}>
                                  Delete
                                </Button>
                              </>
                            ) : null}

                            {canUpdateOwnStatus ? (
                              <select
                                className="field max-w-[180px] py-2"
                                value={task.status}
                                onChange={(event) => handleStatusUpdate(task, event.target.value)}
                              >
                                {statusColumns.map((value) => (
                                  <option key={value} value={value}>
                                    {value}
                                  </option>
                                ))}
                              </select>
                            ) : null}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No tasks on this board"
              description="Add the first task to start planning work, due dates, and ownership."
              action={isAdmin ? <Button onClick={() => setTaskModalOpen(true)}>Create task</Button> : null}
            />
          )}
        </>
      ) : null}

      <ProjectModal
        open={projectModalOpen}
        initialValues={project}
        availableUsers={users}
        showMembers={isAdmin}
        submitting={mutationStatus === "loading"}
        onClose={() => setProjectModalOpen(false)}
        onSubmit={async (payload) => {
          const result = await dispatch(updateProject({ id: projectId, payload }));

          if (result.meta.requestStatus === "fulfilled") {
            setProjectModalOpen(false);
          }
        }}
      />

      <MemberModal
        open={memberModalOpen}
        members={members}
        availableUsers={users}
        submitting={mutationStatus === "loading"}
        onClose={() => setMemberModalOpen(false)}
        onSubmit={async (payload) => {
          const result = await dispatch(addProjectMembers({ id: projectId, payload }));

          if (result.meta.requestStatus === "fulfilled") {
            setMemberModalOpen(false);
          }
        }}
      />

      <TaskModal
        open={taskModalOpen}
        projectId={projectId}
        initialValues={editingTask}
        members={members}
        availableUsers={users}
        submitting={taskMutationStatus === "loading"}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
      />
    </section>
  );
}

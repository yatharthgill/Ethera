import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import { ProjectCard } from "../components/projects/ProjectCard";
import { ProjectModal } from "../components/projects/ProjectModal";
import { Button } from "../components/ui/Button";
import { EmptyState } from "../components/ui/EmptyState";
import { Loader } from "../components/ui/Loader";
import { PageHeader } from "../components/ui/PageHeader";
import {
  createProject,
  deleteProject,
  fetchProjects,
  setProjectsSearch,
  updateProject
} from "../features/projects/projectsSlice";
import { fetchUsers } from "../features/users/usersSlice";
import { usePageTitle } from "../hooks/usePageTitle";

export function ProjectsPage() {
  usePageTitle("Projects");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { items, status, mutationStatus, error, search } = useSelector((state) => state.projects);
  const { items: users } = useSelector((state) => state.users);
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const isAdmin = user?.role === "Admin";

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  useEffect(() => {
    if (isAdmin) {
      dispatch(fetchUsers());
    }
  }, [dispatch, isAdmin]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return items;
    }

    return items.filter((project) => {
      return (
        project.name?.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query)
      );
    });
  }, [items, search]);

  const handleSaveProject = async (payload) => {
    let result;

    if (editingProject?._id) {
      result = await dispatch(updateProject({ id: editingProject._id, payload }));
    } else {
      result = await dispatch(createProject(payload));
    }

    if (result.meta.requestStatus === "fulfilled") {
      setProjectModalOpen(false);
      setEditingProject(null);
    }
  };

  const handleDeleteProject = async (project) => {
    const confirmed = window.confirm(`Delete "${project.name}"? This cannot be undone.`);

    if (confirmed) {
      await dispatch(deleteProject(project._id));
    }
  };

  return (
    <section className="space-y-6">
      <PageHeader
        eyebrow="Projects"
        title="Shared delivery boards"
        description="Every project has a clear owner, team list, and stream of tasks."
        actions={
          isAdmin ? <Button onClick={() => setProjectModalOpen(true)}>Create project</Button> : null
        }
      />

      <div className="panel flex flex-col gap-4 p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            className="field pl-11"
            placeholder="Search projects by name or description"
            value={search}
            onChange={(event) => dispatch(setProjectsSearch(event.target.value))}
          />
        </div>
        <div className="rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
          {filteredProjects.length} project{filteredProjects.length === 1 ? "" : "s"}
        </div>
      </div>

      {status === "loading" ? <Loader label="Loading projects..." /> : null}
      {error ? <div className="rounded-3xl bg-ember/10 px-5 py-4 text-sm text-ember">{error}</div> : null}

      {filteredProjects.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              project={project}
              canManage={isAdmin}
              onOpen={(item) => navigate(`/projects/${item._id}`)}
              onEdit={(item) => {
                setEditingProject(item);
                setProjectModalOpen(true);
              }}
              onDelete={handleDeleteProject}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No projects found"
          description="Create the first project board or broaden your search to see more workspaces."
          action={
            isAdmin ? <Button onClick={() => setProjectModalOpen(true)}>Create first project</Button> : null
          }
        />
      )}

      <ProjectModal
        open={projectModalOpen}
        initialValues={editingProject}
        availableUsers={users}
        showMembers={isAdmin}
        submitting={mutationStatus === "loading"}
        onClose={() => {
          setProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={handleSaveProject}
      />
    </section>
  );
}

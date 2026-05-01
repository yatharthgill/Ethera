import { ArrowRight, Pencil, Trash2, Users } from "lucide-react";

import { Button } from "../ui/Button";

export function ProjectCard({ project, canManage, onOpen, onEdit, onDelete }) {
  return (
    <article className="panel flex h-full flex-col p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-bold text-ink">{project.name}</h3>
          <p className="mt-2 text-sm text-slate-600">{project.description || "No description added yet."}</p>
        </div>
        <div className="rounded-full bg-mist px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-tide">
          {(project.tasks || []).length} tasks
        </div>
      </div>

      <div className="mt-auto space-y-4">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Users size={16} />
          <span>{(project.members || []).length} members</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => onOpen(project)}>
            Open board <ArrowRight className="ml-2" size={16} />
          </Button>
          {canManage ? (
            <>
              <Button variant="secondary" onClick={() => onEdit(project)}>
                <Pencil className="mr-2" size={16} />
                Edit
              </Button>
              <Button variant="danger" onClick={() => onDelete(project)}>
                <Trash2 className="mr-2" size={16} />
                Delete
              </Button>
            </>
          ) : null}
        </div>
      </div>
    </article>
  );
}


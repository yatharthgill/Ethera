import { useEffect, useState } from "react";

import { Button } from "../ui/Button";
import { InputField } from "../ui/InputField";
import { Modal } from "../ui/Modal";
import { TextAreaField } from "../ui/TextAreaField";
import { cn } from "../../utils/cn";

const initialForm = {
  name: "",
  description: "",
  members: []
};

const getMemberId = (member) => (typeof member === "string" ? member : member._id);

export function ProjectModal({
  open,
  initialValues,
  availableUsers = [],
  showMembers = false,
  submitting,
  onClose,
  onSubmit
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (open) {
      setForm({
        name: initialValues?.name || "",
        description: initialValues?.description || "",
        members: (initialValues?.members || []).map(getMemberId)
      });
      setErrors({});
      setSearch("");
    }
  }, [initialValues, open]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Project name is required";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      members: form.members
    });
  };

  const filteredUsers = availableUsers.filter((user) => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return (
      user.name?.toLowerCase().includes(query) ||
      user.email?.toLowerCase().includes(query)
    );
  });

  const toggleMember = (userId) => {
    setForm((current) => ({
      ...current,
      members: current.members.includes(userId)
        ? current.members.filter((memberId) => memberId !== userId)
        : [...current.members, userId]
    }));
  };

  return (
    <Modal
      open={open}
      title={initialValues?._id ? "Edit project" : "Create project"}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="project-form" disabled={submitting}>
            {submitting ? "Saving..." : "Save project"}
          </Button>
        </>
      }
    >
      <form id="project-form" className="space-y-4" onSubmit={handleSubmit}>
        <InputField
          label="Project name"
          name="name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          placeholder="Launch website redesign"
        />
        <TextAreaField
          label="Description"
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="What are we building, and how will the team use this board?"
        />
        {showMembers ? (
          <div className="space-y-3">
            <InputField
              label="Assign members"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search users by name or email"
            />
            <div className="max-h-64 space-y-2 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3">
              {filteredUsers.map((user) => {
                const checked = form.members.includes(user._id);

                return (
                  <label
                    key={user._id}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-sm transition",
                      checked
                        ? "border-tide bg-tide/5"
                        : "border-slate-200 bg-white hover:border-slate-300"
                    )}
                  >
                    <div>
                      <div className="font-semibold text-ink">{user.name}</div>
                      <div className="text-slate-500">{user.email}</div>
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMember(user._id)}
                      className="h-4 w-4 accent-teal-700"
                    />
                  </label>
                );
              })}
              {!filteredUsers.length ? (
                <div className="text-sm text-slate-500">No users match this search.</div>
              ) : null}
            </div>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}

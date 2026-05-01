import { useEffect, useState } from "react";

import { taskStatuses } from "../../utils/constants";
import { Button } from "../ui/Button";
import { InputField } from "../ui/InputField";
import { Modal } from "../ui/Modal";
import { SelectField } from "../ui/SelectField";
import { TextAreaField } from "../ui/TextAreaField";

const initialForm = {
  title: "",
  description: "",
  assignedTo: "",
  dueDate: "",
  status: "Todo"
};

const getAssigneeValue = (task) => {
  if (!task?.assignedTo) {
    return "";
  }

  return typeof task.assignedTo === "string" ? task.assignedTo : task.assignedTo._id;
};

const toInputDate = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

export function TaskModal({
  open,
  members = [],
  availableUsers = [],
  initialValues,
  projectId,
  submitting,
  onClose,
  onSubmit
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm({
        title: initialValues?.title || "",
        description: initialValues?.description || "",
        assignedTo: getAssigneeValue(initialValues),
        dueDate: toInputDate(initialValues?.dueDate),
        status: initialValues?.status || "Todo"
      });
      setErrors({});
    }
  }, [initialValues, open]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};

    if (!form.title.trim()) {
      nextErrors.title = "Task title is required";
    }

    if (!form.assignedTo) {
      nextErrors.assignedTo = "Pick a project member";
    }

    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      assignedTo: form.assignedTo,
      dueDate: form.dueDate || null,
      status: form.status,
      project: projectId
    });
  };

  return (
    <Modal
      open={open}
      title={initialValues?._id ? "Edit task" : "Create task"}
      wide
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="task-form" disabled={submitting}>
            {submitting ? "Saving..." : "Save task"}
          </Button>
        </>
      }
    >
      <form id="task-form" className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit}>
        <InputField
          label="Task title"
          name="title"
          value={form.title}
          onChange={handleChange}
          error={errors.title}
          placeholder="Draft launch copy"
        />
        <SelectField
          label="Assign to"
          name="assignedTo"
          value={form.assignedTo}
          onChange={handleChange}
          error={errors.assignedTo}
        >
          <option value="">Select a member</option>
          {(availableUsers.length ? availableUsers : members).map((member) => (
            <option key={member._id || member.id} value={member._id || member.id}>
              {member.name || member.email || member._id}
            </option>
          ))}
        </SelectField>

        <InputField
          label="Due date"
          name="dueDate"
          type="date"
          value={form.dueDate}
          onChange={handleChange}
        />
        <SelectField label="Status" name="status" value={form.status} onChange={handleChange}>
          {taskStatuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </SelectField>

        <div className="md:col-span-2">
          <TextAreaField
            label="Description"
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Add the work context, desired outcome, and dependencies."
          />
        </div>
      </form>
    </Modal>
  );
}

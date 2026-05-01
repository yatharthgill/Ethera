export const formatDate = (value) => {
  if (!value) {
    return "No due date";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
};

export const formatRelativeRole = (role) => {
  return role === "Admin" ? "Admin access" : "Member access";
};

export const isOverdue = (task) => {
  if (!task?.dueDate || task?.status === "Completed") {
    return false;
  }

  return new Date(task.dueDate) < new Date();
};


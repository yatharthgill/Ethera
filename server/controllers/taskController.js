const mongoose = require("mongoose");

const Project = require("../models/Project");
const Task = require("../models/Task");
const { AppError } = require("../utils/appError");
const { asyncHandler } = require("../utils/asyncHandler");
const { ensureProjectAccess } = require("../utils/projectAccess");
const { resolveUserReferences } = require("../utils/resolveUserReferences");
const { addUserToProjectMembership } = require("../utils/syncProjectMembership");

const populateTaskQuery = (query) => {
  return query
    .populate("project", "name owner members")
    .populate("assignedTo", "name email role");
};

const getVisibleProjectIds = async (user) => {
  if (user.role === "Admin") {
    return null;
  }

  const projects = await Project.find({
    $or: [{ owner: user._id }, { members: user._id }]
  }).select("_id");

  return projects.map((project) => project._id);
};

const listTasks = asyncHandler(async (req, res) => {
  const { projectId, status, assignedTo, q = "", page = 1, limit = 20 } = req.query;
  const parsedPage = Math.max(Number.parseInt(page, 10) || 1, 1);
  const parsedLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 20, 1), 100);
  const query = {};

  if (projectId && mongoose.isValidObjectId(projectId)) {
    query.project = projectId;
  }

  if (status) {
    query.status = status;
  }

  if (assignedTo) {
    const { userIds, unresolved } = await resolveUserReferences([assignedTo]);

    if (unresolved.length) {
      throw new AppError(`Unable to resolve assignee: ${unresolved.join(", ")}`, 400);
    }

    query.assignedTo = userIds[0];
  }

  if (q) {
    query.$or = [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } }
    ];
  }

  const visibleProjectIds = await getVisibleProjectIds(req.user);

  if (visibleProjectIds) {
    query.project = query.project
      ? { $in: visibleProjectIds.filter((project) => project.toString() === query.project.toString()) }
      : { $in: visibleProjectIds };
  }

  const [tasks, total] = await Promise.all([
    populateTaskQuery(
      Task.find(query)
        .sort({ dueDate: 1, createdAt: -1 })
        .skip((parsedPage - 1) * parsedLimit)
        .limit(parsedLimit)
    ),
    Task.countDocuments(query)
  ]);

  res.json({
    tasks,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total
    }
  });
});

const getTask = asyncHandler(async (req, res) => {
  const task = await populateTaskQuery(Task.findById(req.params.id));

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  ensureProjectAccess(req.user, task.project);

  res.json({ task });
});

const createTask = asyncHandler(async (req, res) => {
  const { title, description = "", project: projectId, assignedTo, status = "Todo", dueDate = null } = req.body;
  const project = await Project.findById(projectId);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  const { userIds, unresolved } = await resolveUserReferences([assignedTo]);

  if (unresolved.length || !userIds.length) {
    throw new AppError(`Unable to resolve assignee: ${unresolved.join(", ") || assignedTo}`, 400);
  }

  const assigneeId = userIds[0];
  const projectMemberIds = [...new Set([project.owner.toString(), ...project.members.map((member) => member.toString())])];

  if (!projectMemberIds.includes(assigneeId)) {
    project.members.addToSet(assigneeId);
    await project.save();
    await addUserToProjectMembership(project._id, assigneeId);
  }

  const task = await Task.create({
    title,
    description,
    project: project._id,
    assignedTo: assigneeId,
    status,
    dueDate
  });

  project.tasks.addToSet(task._id);
  await project.save();

  res.status(201).json({
    task: await populateTaskQuery(Task.findById(task._id))
  });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate("project", "owner members");

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  ensureProjectAccess(req.user, task.project);

  if (req.user.role === "Member") {
    const assignedToId = task.assignedTo.toString();
    const incomingKeys = Object.keys(req.body);

    if (assignedToId !== req.user._id.toString()) {
      throw new AppError("Members can only update tasks assigned to them", 403);
    }

    if (incomingKeys.some((key) => key !== "status")) {
      throw new AppError("Members can only update task status", 403);
    }

    task.status = req.body.status ?? task.status;
  } else {
    if (req.body.title !== undefined) {
      task.title = req.body.title;
    }
    if (req.body.description !== undefined) {
      task.description = req.body.description;
    }
    if (req.body.status !== undefined) {
      task.status = req.body.status;
    }
    if (req.body.dueDate !== undefined) {
      task.dueDate = req.body.dueDate || null;
    }
    if (req.body.assignedTo !== undefined) {
      const { userIds, unresolved } = await resolveUserReferences([req.body.assignedTo]);

      if (unresolved.length || !userIds.length) {
        throw new AppError(`Unable to resolve assignee: ${unresolved.join(", ") || req.body.assignedTo}`, 400);
      }

      const projectMemberIds = [
        ...new Set([task.project.owner.toString(), ...task.project.members.map((member) => member.toString())])
      ];

      if (!projectMemberIds.includes(userIds[0])) {
        await Project.findByIdAndUpdate(task.project._id, {
          $addToSet: { members: userIds[0] }
        });
        await addUserToProjectMembership(task.project._id, userIds[0]);
      }

      task.assignedTo = userIds[0];
    }
  }

  await task.save();

  res.json({
    task: await populateTaskQuery(Task.findById(task._id))
  });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    throw new AppError("Task not found", 404);
  }

  await Promise.all([
    Task.findByIdAndDelete(task._id),
    Project.findByIdAndUpdate(task.project, { $pull: { tasks: task._id } })
  ]);

  res.json({ message: "Task deleted successfully" });
});

module.exports = {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask
};

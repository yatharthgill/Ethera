const Project = require("../models/Project");
const Task = require("../models/Task");
const { asyncHandler } = require("../utils/asyncHandler");

const getVisibleProjectIds = async (user) => {
  if (user.role === "Admin") {
    return null;
  }

  const projects = await Project.find({
    $or: [{ owner: user._id }, { members: user._id }]
  }).select("_id");

  return projects.map((project) => project._id);
};

const getDashboard = asyncHandler(async (req, res) => {
  const visibleProjectIds = await getVisibleProjectIds(req.user);
  const visibilityMatch = visibleProjectIds ? { project: { $in: visibleProjectIds } } : {};
  const now = new Date();

  const [totalTasks, completedTasks, pendingTasks, overdueTasks, assignedTasks, totalProjects] =
    await Promise.all([
      Task.countDocuments(visibilityMatch),
      Task.countDocuments({ ...visibilityMatch, status: "Completed" }),
      Task.countDocuments({ ...visibilityMatch, status: { $ne: "Completed" } }),
      Task.countDocuments({
        ...visibilityMatch,
        dueDate: { $lt: now },
        status: { $ne: "Completed" }
      }),
      Task.find({ ...visibilityMatch, assignedTo: req.user._id })
        .populate("project", "name")
        .sort({ dueDate: 1, createdAt: -1 })
        .limit(6),
      visibleProjectIds
        ? Project.countDocuments({ _id: { $in: visibleProjectIds } })
        : Project.countDocuments()
    ]);

  res.json({
    totalTasks,
    completedTasks,
    pendingTasks,
    overdueTasks,
    assignedTasks,
    totalProjects: totalProjects
  });
});

module.exports = { getDashboard };


const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");
const { AppError } = require("../utils/appError");
const { asyncHandler } = require("../utils/asyncHandler");
const { ensureProjectAccess } = require("../utils/projectAccess");
const { resolveUserReferences } = require("../utils/resolveUserReferences");
const { syncProjectMembership } = require("../utils/syncProjectMembership");

const populateProject = (projectId) => {
  return Project.findById(projectId)
    .populate("owner", "name email role")
    .populate("members", "name email role");
};

const listProjects = asyncHandler(async (req, res) => {
  const { q = "", page = 1, limit = 12 } = req.query;
  const parsedPage = Math.max(Number.parseInt(page, 10) || 1, 1);
  const parsedLimit = Math.min(Math.max(Number.parseInt(limit, 10) || 12, 1), 100);

  const query = {};

  if (q) {
    query.$or = [
      { name: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } }
    ];
  }

  if (req.user.role !== "Admin") {
    query.$or = [...(query.$or || []), { members: req.user._id }, { owner: req.user._id }];
  }

  const mongoQuery =
    req.user.role !== "Admin" && q
      ? {
          $and: [
            { $or: [{ members: req.user._id }, { owner: req.user._id }] },
            {
              $or: [
                { name: { $regex: q, $options: "i" } },
                { description: { $regex: q, $options: "i" } }
              ]
            }
          ]
        }
      : query;

  const [projects, total] = await Promise.all([
    Project.find(mongoQuery)
      .populate("owner", "name email role")
      .populate("members", "name email role")
      .sort({ createdAt: -1 })
      .skip((parsedPage - 1) * parsedLimit)
      .limit(parsedLimit),
    Project.countDocuments(mongoQuery)
  ]);

  res.json({
    projects,
    pagination: {
      page: parsedPage,
      limit: parsedLimit,
      total
    }
  });
});

const getProject = asyncHandler(async (req, res) => {
  const project = await populateProject(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  ensureProjectAccess(req.user, project);

  res.json({ project });
});

const createProject = asyncHandler(async (req, res) => {
  const { name, description = "", members = [] } = req.body;
  const { userIds, unresolved } = await resolveUserReferences(members);

  if (unresolved.length) {
    throw new AppError(`Unable to resolve members: ${unresolved.join(", ")}`, 400);
  }

  const memberIds = [...new Set([req.user._id.toString(), ...userIds])];

  const project = await Project.create({
    name,
    description,
    owner: req.user._id,
    members: memberIds
  });

  await syncProjectMembership(project._id, memberIds);

  res.status(201).json({
    project: await populateProject(project._id)
  });
});

const updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  project.name = req.body.name ?? project.name;
  project.description = req.body.description ?? project.description;

  if (Array.isArray(req.body.members)) {
    const { userIds, unresolved } = await resolveUserReferences(req.body.members);

    if (unresolved.length) {
      throw new AppError(`Unable to resolve members: ${unresolved.join(", ")}`, 400);
    }

    project.members = [...new Set([project.owner.toString(), ...userIds])];
  }

  await project.save();

  await syncProjectMembership(
    project._id,
    project.members.map((member) => member.toString())
  );

  res.json({
    project: await populateProject(project._id)
  });
});

const deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  await Promise.all([
    Task.deleteMany({ project: project._id }),
    User.updateMany({ projects: project._id }, { $pull: { projects: project._id } }),
    Project.findByIdAndDelete(project._id)
  ]);

  res.json({ message: "Project deleted successfully" });
});

const updateMembers = asyncHandler(async (req, res) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    throw new AppError("Project not found", 404);
  }

  const { members = [] } = req.body;
  const { userIds, unresolved } = await resolveUserReferences(members);

  if (unresolved.length) {
    throw new AppError(`Unable to resolve members: ${unresolved.join(", ")}`, 400);
  }

  const memberIds = [...new Set([project.owner.toString(), ...userIds])];
  project.members = memberIds;
  await project.save();

  await syncProjectMembership(project._id, memberIds);

  res.json({
    project: await populateProject(project._id)
  });
});

module.exports = {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateMembers,
  updateProject
};

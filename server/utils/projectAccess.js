const { AppError } = require("./appError");

const getEntityId = (entity) => {
  if (!entity) {
    return null;
  }

  if (typeof entity === "string") {
    return entity;
  }

  if (entity._id) {
    return entity._id.toString();
  }

  return entity.toString();
};

const hasProjectAccess = (user, project) => {
  if (!user || !project) {
    return false;
  }

  if (user.role === "Admin") {
    return true;
  }

  const userId = getEntityId(user);
  const ownerId = getEntityId(project.owner);
  const memberIds = (project.members || []).map(getEntityId).filter(Boolean);

  return ownerId === userId || memberIds.includes(userId);
};

const ensureProjectAccess = (user, project) => {
  if (!hasProjectAccess(user, project)) {
    throw new AppError("You do not have access to this project", 403);
  }
};

module.exports = { ensureProjectAccess, hasProjectAccess };

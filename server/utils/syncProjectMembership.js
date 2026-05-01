const mongoose = require("mongoose");

const User = require("../models/User");

const syncProjectMembership = async (projectId, memberIds) => {
  const objectIds = memberIds.map((memberId) => new mongoose.Types.ObjectId(memberId));

  await User.updateMany(
    { projects: projectId, _id: { $nin: objectIds } },
    { $pull: { projects: projectId } }
  );
  await User.updateMany({ _id: { $in: objectIds } }, { $addToSet: { projects: projectId } });
};

const addUserToProjectMembership = async (projectId, userId) => {
  await User.findByIdAndUpdate(userId, { $addToSet: { projects: projectId } });
};

module.exports = {
  addUserToProjectMembership,
  syncProjectMembership
};


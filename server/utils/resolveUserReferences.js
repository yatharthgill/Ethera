const mongoose = require("mongoose");

const User = require("../models/User");

const normalizeIdentifier = (value) => value.trim().toLowerCase();

const resolveUserReferences = async (identifiers = []) => {
  const uniqueIdentifiers = [...new Set(identifiers.map((value) => value.trim()).filter(Boolean))];

  if (!uniqueIdentifiers.length) {
    return {
      userIds: [],
      unresolved: []
    };
  }

  const objectIds = uniqueIdentifiers.filter((value) => mongoose.isValidObjectId(value));
  const emails = uniqueIdentifiers
    .filter((value) => value.includes("@"))
    .map(normalizeIdentifier);

  const users = await User.find({
    $or: [{ _id: { $in: objectIds } }, { email: { $in: emails } }]
  }).select("_id email");

  const foundIds = users.map((user) => user._id.toString());
  const foundEmails = users.map((user) => user.email.toLowerCase());

  const unresolved = uniqueIdentifiers.filter((value) => {
    const normalized = value.toLowerCase();

    if (mongoose.isValidObjectId(value)) {
      return !foundIds.includes(value.toString());
    }

    if (value.includes("@")) {
      return !foundEmails.includes(normalized);
    }

    return true;
  });

  return {
    userIds: [...new Set(users.map((user) => user._id.toString()))],
    unresolved
  };
};

module.exports = { resolveUserReferences };

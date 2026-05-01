const User = require("../models/User");
const { asyncHandler } = require("../utils/asyncHandler");

const listUsers = asyncHandler(async (req, res) => {
  const { q = "", role } = req.query;
  const query = {};

  if (role) {
    query.role = role;
  }

  if (q) {
    query.$or = [
      { name: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } }
    ];
  }

  const users = await User.find(query)
    .select("name email role projects createdAt")
    .sort({ role: 1, name: 1, createdAt: -1 });

  res.json({ users });
});

module.exports = { listUsers };


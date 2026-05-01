const User = require("../models/User");
const { AppError } = require("../utils/appError");
const { asyncHandler } = require("../utils/asyncHandler");
const { generateToken } = require("../utils/generateToken");

const signup = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });

  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || "Member"
  });

  const token = generateToken(user._id);

  res.status(201).json({
    token,
    user: user.toJSON()
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken(user._id);

  res.json({
    token,
    user: user.toJSON()
  });
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.json({
    user: req.user
  });
});

module.exports = {
  getCurrentUser,
  login,
  signup
};


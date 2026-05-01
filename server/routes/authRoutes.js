const express = require("express");
const { body } = require("express-validator");

const { getCurrentUser, login, signup } = require("../controllers/authController");
const { protect } = require("../middlewares/authMiddleware");
const { validateRequest } = require("../middlewares/validateRequest");

const router = express.Router();

router.post(
  "/signup",
  [
    body("name").trim().notEmpty().withMessage("Name is required"),
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters long"),
    body("role").optional().isIn(["Admin", "Member"]).withMessage("Invalid role"),
    validateRequest
  ],
  signup
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password").notEmpty().withMessage("Password is required"),
    validateRequest
  ],
  login
);

router.get("/me", protect, getCurrentUser);

module.exports = router;


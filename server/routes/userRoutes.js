const express = require("express");
const { query } = require("express-validator");

const { listUsers } = require("../controllers/userController");
const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");
const { validateRequest } = require("../middlewares/validateRequest");

const router = express.Router();

router.use(protect, authorize("Admin"));

router.get(
  "/",
  [
    query("role").optional().isIn(["Admin", "Member"]).withMessage("Invalid role"),
    validateRequest
  ],
  listUsers
);

module.exports = router;


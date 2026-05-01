const express = require("express");
const { body, param, query } = require("express-validator");

const {
  createProject,
  deleteProject,
  getProject,
  listProjects,
  updateMembers,
  updateProject
} = require("../controllers/projectController");
const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");
const { validateRequest } = require("../middlewares/validateRequest");

const router = express.Router();

router.use(protect);

router.get(
  "/",
  [query("page").optional().isInt({ min: 1 }), query("limit").optional().isInt({ min: 1 }), validateRequest],
  listProjects
);

router.post(
  "/",
  [
    authorize("Admin"),
    body("name").trim().notEmpty().withMessage("Project name is required"),
    body("description").optional().isString(),
    body("members").optional().isArray().withMessage("Members must be an array"),
    body("members.*").optional().isString().withMessage("Each member must be an id or email"),
    validateRequest
  ],
  createProject
);

router.get("/:id", [param("id").isMongoId().withMessage("Invalid project id"), validateRequest], getProject);

router.put(
  "/:id",
  [
    authorize("Admin"),
    param("id").isMongoId().withMessage("Invalid project id"),
    body("name").optional().trim().notEmpty().withMessage("Project name cannot be empty"),
    body("description").optional().isString(),
    body("members").optional().isArray().withMessage("Members must be an array"),
    body("members.*").optional().isString().withMessage("Each member must be an id or email"),
    validateRequest
  ],
  updateProject
);

router.delete(
  "/:id",
  [authorize("Admin"), param("id").isMongoId().withMessage("Invalid project id"), validateRequest],
  deleteProject
);

router.post(
  "/:id/members",
  [
    authorize("Admin"),
    param("id").isMongoId().withMessage("Invalid project id"),
    body("members").isArray().withMessage("Members must be an array"),
    body("members.*").isString().withMessage("Each member must be an id or email"),
    validateRequest
  ],
  updateMembers
);

module.exports = router;

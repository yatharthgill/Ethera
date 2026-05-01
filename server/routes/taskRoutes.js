const express = require("express");
const { body, param, query } = require("express-validator");

const { createTask, deleteTask, getTask, listTasks, updateTask } = require("../controllers/taskController");
const { protect } = require("../middlewares/authMiddleware");
const { authorize } = require("../middlewares/roleMiddleware");
const { validateRequest } = require("../middlewares/validateRequest");

const router = express.Router();

router.use(protect);

router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }),
    query("limit").optional().isInt({ min: 1 }),
    query("projectId").optional().isMongoId().withMessage("Invalid project id"),
    query("status")
      .optional()
      .isIn(["Todo", "In Progress", "Completed"])
      .withMessage("Invalid task status"),
    validateRequest
  ],
  listTasks
);

router.post(
  "/",
  [
    authorize("Admin"),
    body("title").trim().notEmpty().withMessage("Task title is required"),
    body("description").optional().isString(),
    body("project").isString().notEmpty().withMessage("Project is required"),
    body("assignedTo").isString().notEmpty().withMessage("Assignee is required"),
    body("status")
      .optional()
      .isIn(["Todo", "In Progress", "Completed"])
      .withMessage("Invalid task status"),
    body("dueDate").optional({ nullable: true }).isISO8601().withMessage("Invalid due date"),
    validateRequest
  ],
  createTask
);

router.get("/:id", [param("id").isMongoId().withMessage("Invalid task id"), validateRequest], getTask);

router.put(
  "/:id",
  [
    param("id").isMongoId().withMessage("Invalid task id"),
    body("title").optional().trim().notEmpty().withMessage("Task title cannot be empty"),
    body("description").optional().isString(),
    body("assignedTo").optional().isString().notEmpty().withMessage("Assignee cannot be empty"),
    body("status")
      .optional()
      .isIn(["Todo", "In Progress", "Completed"])
      .withMessage("Invalid task status"),
    body("dueDate").optional({ nullable: true }).isISO8601().withMessage("Invalid due date"),
    validateRequest
  ],
  updateTask
);

router.delete(
  "/:id",
  [authorize("Admin"), param("id").isMongoId().withMessage("Invalid task id"), validateRequest],
  deleteTask
);

module.exports = router;

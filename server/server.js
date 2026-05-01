const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const compression = require("compression");
const rateLimit = require("express-rate-limit");

const { loadEnv } = require("./config/env");
const { connectDB } = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/userRoutes");
const { notFound } = require("./middlewares/notFound");
const { errorHandler } = require("./middlewares/errorHandler");

const start = async () => {
  const env = loadEnv();
  await connectDB(env.mongoUri);

  const app = express();

  app.set("trust proxy", 1);

  app.use(helmet());
  const corsOrigin =
    env.corsOrigin === "*"
      ? true
      : env.corsOrigin
          .split(",")
          .map((origin) => origin.trim())
          .filter(Boolean);
  app.use(
    cors({
      origin: corsOrigin,
      credentials: env.corsOrigin !== "*"
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: false }));
  app.use(compression());
  app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

  app.use(
    "/api",
    rateLimit({
      windowMs: 60 * 1000,
      limit: env.rateLimitPerMin,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.get("/", (req, res) => {
    res.json({
      ok: true,
      service: "ethera-server",
      docs: {
        health: "/api/health",
        auth: "/api/auth",
        projects: "/api/projects",
        tasks: "/api/tasks",
        dashboard: "/api/dashboard",
        users: "/api/users"
      }
    });
  });

  app.get("/api/health", (req, res) => {
    res.json({
      ok: true,
      service: "ethera-server",
      timestamp: new Date().toISOString()
    });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/projects", projectRoutes);
  app.use("/api/tasks", taskRoutes);
  app.use("/api/dashboard", dashboardRoutes);
  app.use("/api/users", userRoutes);

  app.use(notFound);
  app.use(errorHandler);

  app.listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });
};

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

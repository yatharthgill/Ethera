const path = require("path");
const dotenv = require("dotenv");

const loadEnv = () => {
  dotenv.config({ path: path.resolve(process.cwd(), ".env") });

  const nodeEnv = process.env.NODE_ENV || "development";
  const portRaw = process.env.PORT || "5000";
  const port = Number.parseInt(portRaw, 10);

  const mongoUri = process.env.MONGO_URI;
  const corsOrigin = process.env.CORS_ORIGIN || "http://localhost:5173";
  const rateLimitPerMin = Number.parseInt(process.env.RATE_LIMIT_PER_MIN || "120", 10);
  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "1d";

  if (!mongoUri) {
    throw new Error("Missing required env var: MONGO_URI");
  }
  if (!Number.isFinite(port)) {
    throw new Error("Invalid PORT");
  }
  if (!jwtSecret) {
    throw new Error("Missing required env var: JWT_SECRET");
  }

  return {
    nodeEnv,
    port,
    mongoUri,
    corsOrigin,
    rateLimitPerMin,
    jwtSecret,
    jwtExpiresIn
  };
};

module.exports = { loadEnv };

import 'dotenv/config';

export const config = {
  port: process.env.PORT || 4000,
  mongoUri: process.env.MONGO_URI || "mongodb://localhost:27017/notes_app",
  jwtSecret: process.env.JWT_SECRET || "super-secret",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "15m",
  refreshSecret: process.env.REFRESH_SECRET || "another-secret",
  refreshExpiresIn: process.env.REFRESH_EXPIRES_IN || "7d",
  redisUrl: process.env.REDIS_URL || "redis://localhost:6379",
  allowedOrigin: process.env.ALLOWED_ORIGIN || "*",
  pyNotifyUrl: process.env.PY_WS_NOTIFY_URL || ""
};

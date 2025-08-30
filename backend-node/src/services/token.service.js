import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { pub } from "./redis.js"; // ✅ use named import

const REFRESH_PREFIX = "refresh:";

// Save refresh token in Redis
export async function storeRefreshToken(userId, jti, token, expSeconds) {
  const key = `${REFRESH_PREFIX}${userId}:${jti}`;
  await pub.set(key, token, "EX", expSeconds);
}

// Validate refresh token
export async function validateRefreshToken(userId, jti) {
  const key = `${REFRESH_PREFIX}${userId}:${jti}`;
  return await pub.get(key);
}

// Revoke refresh token
export async function revokeRefreshToken(userId, jti) {
  const key = `${REFRESH_PREFIX}${userId}:${jti}`;
  await pub.del(key);
}

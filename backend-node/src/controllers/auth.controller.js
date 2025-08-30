import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { hashPassword, verifyPassword } from "../utils/crypto.js";
import { config } from "../config.js";
import { z } from "zod";
import { storeRefreshToken, validateRefreshToken, revokeRefreshToken } from "../services/token.service.js";
import { randomUUID } from "crypto";

// Validation schema
const credsSchema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(128),
});

// Helper: sign tokens
function signTokens(user) {
  const jti = randomUUID(); // unique id for refresh token

  const access = jwt.sign(
    { sub: user._id, username: user.username, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

  const refresh = jwt.sign(
    { sub: user._id, jti },
    config.refreshSecret,
    { expiresIn: config.refreshExpiresIn }
  );

  return { access, refresh, jti };
}

// Signup
export async function signup(req, res) {
  const parsed = credsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload" });

  const { username, password } = parsed.data;
  const exists = await User.findOne({ username });
  if (exists) return res.status(409).json({ message: "Username already taken" });

  const passwordHash = await hashPassword(password);
  const user = await User.create({ username, passwordHash });

  const { access, refresh, jti } = signTokens(user);

  // store refresh in Redis
  const expSeconds = 60 * 60 * 24 * 7; // 7 days
  await storeRefreshToken(user._id.toString(), jti, refresh, expSeconds);

  res.status(201).json({
    user: { id: user._id, username: user.username, role: user.role },
    tokens: { access, refresh },
  });
}

// Login
export async function login(req, res) {
  const parsed = credsSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Invalid payload" });

  const { username, password } = parsed.data;
  const user = await User.findOne({ username });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const { access, refresh, jti } = signTokens(user);

  const expSeconds = 60 * 60 * 24 * 7;
  await storeRefreshToken(user._id.toString(), jti, refresh, expSeconds);

  res.json({
    user: { id: user._id, username: user.username, role: user.role },
    tokens: { access, refresh },
  });
}

// Refresh
export async function refreshToken(req, res) {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ message: "Missing refresh token" });

  try {
    const payload = jwt.verify(token, config.refreshSecret);
    const { sub: userId, jti } = payload;

    // check Redis
    const stored = await validateRefreshToken(userId, jti);
    if (!stored || stored !== token) {
      return res.status(401).json({ message: "Invalid or expired refresh token" });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(401).json({ message: "Invalid token" });

    // issue new tokens
    const { access, refresh, jti: newJti } = signTokens(user);

    // replace old refresh with new one
    await revokeRefreshToken(userId, jti);
    const expSeconds = 60 * 60 * 24 * 7;
    await storeRefreshToken(userId, newJti, refresh, expSeconds);

    res.json({ access, refresh });
  } catch (err) {
    console.error(err);
    res.status(401).json({ message: "Invalid or expired refresh token" });
  }
}
// Logout
export async function logout(req, res) {
  const { token } = req.body || {};
  if (!token) return res.status(400).json({ message: "Missing refresh token" });

  try {
    const payload = jwt.verify(token, config.refreshSecret);
    const { sub: userId, jti } = payload;

    // Remove the refresh token from Redis
    await revokeRefreshToken(userId, jti);

    res.json({ message: "Logged out successfully" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: "Invalid refresh token" });
  }
}

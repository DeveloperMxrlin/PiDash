const express = require("express");
const Database = require("better-sqlite3");
const jwt = require("jsonwebtoken");
const speakeasy = require("speakeasy");
const bcrypt = require("bcrypt");
const rateLimit = require("express-rate-limit");
const joi = require("joi");
const { v4: uuidv4 } = require("uuid");
const { authenticateJWT, JWT_SECRET, tokenBlacklist } = require("../middleware/authMiddleware");

const router = express.Router();

const db = new Database("/home/pi/developer/users.db");

const pending2FA = new Map();

db.prepare(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    password_hash TEXT,
    secret TEXT,
    role TEXT CHECK(role IN ('admin', 'user-read', 'user-read-write')) NOT NULL DEFAULT 'user-read',
    login_count INTEGER DEFAULT 0
  )
`).run();

const userExists = db.prepare("SELECT 1 FROM users WHERE username = ?").get(process.env.ADMIN_USER);
if (!userExists) {
  const passwordHash = bcrypt.hashSync(process.env.ADMIN_PASSWORD, SALT_ROUNDS);
  db.prepare("INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)").run(
    process.env.ADMIN_USER,
    passwordHash,
    "admin"
  );
}

const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 5,
  handler: (req, res, next) => {
    console.log(`Login Rate limit exceeded for IP ${req.ip} at ${new Date().toISOString()}`);
    res.status(429).send("Too many login attempts. Please wait 5 minutes.");
  }
});

const loginSchema = joi.object({
  username: joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .required(),

  password: joi.string()
    .min(8)
    .max(128)
    .required(),

  token: joi.string()
    .length(6)
    .regex(/^[0-9]{6}$/)
    .required()
});

router.post("/login", loginLimiter, async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).send("Missing fields");
  }

  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (!user) return res.status(403).send("Invalid credentials");

  const passwordValid = await bcrypt.compare(password, user.password_hash);
  if (!passwordValid) return res.status(403).send("Invalid credentials");

  const isAdmin = user.role === "admin";
  if (isAdmin || user.login_count % 5 === 0) {
    const sessionId = uuidv4();
    pending2FA.set(sessionId, username);
    console.log("Requiring 2fa from " + username);
    return res.status(206).json({ requires2FA: true, sessionId });
  }

  db.prepare("UPDATE users SET login_count = login_count + 1 WHERE username = ?").run(username);

  const jwtToken = jwt.sign({ username, role: user.role }, JWT_SECRET, { expiresIn: "1h" });

  res.cookie("token", jwtToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 1000,
  });

  console.log(`User ${username} logged in without 2FA at ${new Date().toISOString()} from IP ${req.ip}`);
  res.send({ message: "Login successful" });
});

router.post("/verify", async (req, res) => {
  const { sessionId, token } = req.body;

  if (!pending2FA.has(sessionId)) {
    return res.status(400).send("Invalid or expired session");
  }

  const username = pending2FA.get(sessionId);
  const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
  if (!user) return res.status(403).send("Invalid session");

  const verified = speakeasy.totp.verify({
    secret: user.secret,
    encoding: "base32",
    token,
  });

  if (!verified) {
    return res.status(403).send("Invalid Code");
  }

  // Remove session and update login count
  pending2FA.delete(sessionId);
  db.prepare("UPDATE users SET login_count = login_count + 1 WHERE username = ?").run(username);

  const jwtToken = jwt.sign({ username, role: user.role }, JWT_SECRET, { expiresIn: "1h" });

  res.cookie("token", jwtToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 1000,
  });

  console.log(`User ${username} completed 2FA login at ${new Date().toISOString()} from IP ${req.ip}`);
  res.send({ message: "Login successful" });
});

// /logout
router.post("/logout", authenticateJWT, (req, res) => {
  const token = req.cookies?.token;
  const user = req.user;

  if (token && user?.exp) {
    tokenBlacklist.set(token, user.exp * 1000);
  }

  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  res.send("Logged out successfully");
});

module.exports = router;
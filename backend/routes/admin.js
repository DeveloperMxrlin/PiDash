const express = require("express");
const Database = require("better-sqlite3");
const speakeasy = require("speakeasy");
const bcrypt = require("bcrypt");
const joi = require("joi");

const db = new Database("users.db");
const SALT_ROUNDS = 10;
const ADMIN_USER = process.env.ADMIN_USER;

const router = express.Router();

router.get("/users", (req, res) => {
  try {
    const rows = db.prepare("SELECT username, secret, role, login_count FROM users").all();

    const users = rows.map(user => ({
      username: user.username,
      role: user.role,
      logins: user.login_count
    }));

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).send("Error loading users");
  }
});

const createSchema = joi.object({
  username: joi.string()
    .alphanum()
    .min(3)
    .max(30)
    .required(),

  password: joi.string()
    .min(8)
    .max(128)
    .required()
});

router.post("/create-user", async (req, res) => {
  const { error, value } = createSchema.validate(req.body);

  if (error) {
    return res.status(400).json({ error: error.details.map(e => e.message) });
  }

  const { username, password } = value;

  try {
    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const secret = speakeasy.generateSecret({ name: `PiDash (${username})` });
    const role = "user-read";

    const stmt = db.prepare("INSERT INTO users (username, password_hash, secret, role) VALUES (?, ?, ?, ?)");
    stmt.run(username, password_hash, secret.base32, role);

    res.status(201).json({ 
      message: "User created", 
      secret: secret.base32,
      otpauth_url: secret.otpauth_url 
    });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      res.status(409).json({ error: "Username already exists" });
    } else {
      console.error(err);
      res.status(500).json({ error: "Internal Server error" });
    }
  }
});

router.post("/change-password", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: "Username and new password are required" });
  }

  if (username === process.env.ADMIN_USER) {
    return res.status(403).json({ error: "Cannot change password of root admin" });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    db.prepare("UPDATE users SET password_hash = ? WHERE username = ?").run(password_hash, username);

    res.json({ message: "Password updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server error" });
  }
});

router.post("/generate-secret", (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ error: "Username is required" });
  }

  try {
    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const secret = speakeasy.generateSecret({ name: `PiDash (${username})` });

    db.prepare("UPDATE users SET secret = ? WHERE username = ?").run(secret.base32, username);

    res.json({
      message: "New secret generated",
      secret: secret.base32,
      otpauth_url: secret.otpauth_url
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server error" });
  }
});

router.post("/delete-user", (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ error: "Username missing" });
  }

  if (username === process.env.ADMIN_USER) {
    return res.status(403).json({ error: "Cannot delete root admin" });
  }

  try {
    const result = db.prepare("DELETE FROM users WHERE username = ?").run(username);

    if (result.changes === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ message: `User '${username}' was deleted` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server error" });
  }
});

module.exports = router;

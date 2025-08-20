const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;

let tokenBlacklist = new Map();

function authenticateJWT(req, res, next) {
  const token = req.cookies?.token;
  if (!token) {
    return res.status(401).send("No Token provided");
  }

  if (tokenBlacklist.has(token)) return res.status(403).send("Token invalid");

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).send("Token invalid");
    req.user = user;  // hier steht payload, z.B. { username, role, iat, exp }
    next();
  });
}

function requireAdmin(req, res, next) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Access forbidden" });
  }
  next();
}

setInterval(() => {
  const now = Date.now();
  let removedCount = 0;

  for (const [token, expiry] of tokenBlacklist.entries()) {
    if (expiry < now) {
      tokenBlacklist.delete(token);
      removedCount++;
    }
  }

  if (removedCount > 0) {
    console.log(`Cleared ${removedCount} tokens from the blacklist at ${new Date().toISOString()}`);
  }
}, 60 * 60 * 1000);


module.exports = { authenticateJWT, requireAdmin, JWT_SECRET, tokenBlacklist };
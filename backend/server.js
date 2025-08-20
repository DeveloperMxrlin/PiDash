const express = require("express");
const bodyParser = require("body-parser");
const helmet = require("helmet");
require("dotenv").config();
const { authenticateJWT, requireAdmin } = require("./middleware/authMiddleware");

const authRouter = require("./routes/auth");
const sysinfoRouter = require("./routes/sysinfo");
const adminRouter = require("./routes/admin");
const fileRouter = require("./routes/file");

const app = express();
const PORT = process.env.PORT || 1104;

app.set('trust proxy', '192.168.178.0/24');
app.use(bodyParser.json());

const cors = require("cors");

const allowedOrigins = [
  "http://localhost:3000",
  "http://192.168.178.43:3000",
  "http://mxrlinpi.ddns.net",
  "https://mxrlinpi.ddns.net",
  "http://192.168.178.43:1104"
];

const strictCors = cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS, origin: " + origin));
    }
  },
  credentials: true,
});

const relaxedCors = cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
});

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],            // nur Skripte von eigener Domain
        styleSrc: ["'self'", "'unsafe-inline'"], // Styles von eigenem Server + Inline erlaubt (wenn nötig)
        imgSrc: ["'self'", "data:"],    // Bilder von eigenem Server + data URLs
        connectSrc: ["'self'", "ws:"],  // z.B. API oder Websocket-Verbindungen
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],           // keine <object>, <embed>, <applet>
        frameSrc: ["'none'"],            // keine Frames erlaubt
      },
    },
  })
);

const cookieParser = require("cookie-parser");
app.use(cookieParser());

app.use("/file", relaxedCors, authenticateJWT, fileRouter);

app.use(strictCors);

app.use("/auth", authRouter);
app.use("/sysinfo", authenticateJWT, sysinfoRouter);
app.use("/admin", authenticateJWT, requireAdmin, adminRouter);

app.get("/me", authenticateJWT, (req, res) => {
  res.json({
    username: req.user.username,
    role: req.user.role,
    exp: req.user.exp
  });
});

app.listen(PORT, () => {
  console.log(`Server läuft auf http://localhost:${PORT}`);
});
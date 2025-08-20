const path = require("path");

// aktuelles Arbeitsverzeichnis
const CURRENT_DIR = process.cwd();
const PROD_DIR = "/var/www/sysinfo";

// Prüfen, ob wir in Production oder Dev arbeiten
const isProd = CURRENT_DIR === PROD_DIR;

module.exports = {
  apps: [
    {
      name: isProd ? "sysinfo-production" : "sysinfo-development",
      script: "server.js",
      cwd: CURRENT_DIR, // pm2 arbeitet im aktuellen Verzeichnis
      env: {
        NODE_ENV: isProd ? "production" : "development",
        PORT: 1104,
      },
      // Dev-spezifisch
      ...(isProd
        ? {
            watch: false, // Prod braucht kein watch
          }
        : {
            interpreter: path.join(CURRENT_DIR, "node_modules/.bin/nodemon"),
            watch: true,
            ignore_watch: ["node_modules"],
          }),
    },
  ],
};


/**
 * 
 * Commands:
 * 
 * pm2 start ecosystem.config.js [--only sysinfo-prod | --only sysinfo-dev]
 * 
 * pm2 stop ecosystem.config.js [--only sysinfo-prod | --only sysinfo-dev]
 * 
 * pm2 logs
 * 
 * pm2 list
 * 
 */
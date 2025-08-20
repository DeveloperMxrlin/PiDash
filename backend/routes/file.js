const express = require("express");
const path = require("path");
const fs = require("fs");

const router = express.Router();

const NAS_ROOT = "/srv/dev-disk-by-uuid-322656012655C70F/nas";

router.get("/list{/*path}", (req, res) => {
  const subPathArray = req.params.path || [];
  const subPath = Array.isArray(subPathArray) ? subPathArray.join('/') : subPathArray;
  const dirPath = path.join(NAS_ROOT, subPath);

  if (!dirPath.startsWith(NAS_ROOT)) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }

  if (!fs.existsSync(dirPath) || !fs.lstatSync(dirPath).isDirectory()) {
    return res.status(404).json({ error: "Ordner nicht gefunden" });
  }

  const entries = fs.readdirSync(dirPath).map((name) => {
    const fullPath = path.join(dirPath, name);
    const stats = fs.lstatSync(fullPath);

    return {
      name,
      type: stats.isDirectory() ? "folder" : "file",
      size: stats.size,
      modified: stats.mtime,
    };
  });

  res.json({ path: "/" + subPath, entries });
});

router.get("/content{/*path}", (req, res) => {
  const filePathArray = req.params.path || [];
  const filePath = path.join(NAS_ROOT, ...filePathArray);

  // Sicherheitscheck: Datei muss im NAS_ROOT liegen
  if (!filePath.startsWith(NAS_ROOT)) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }

  // Prüfen ob Datei existiert und eine Datei (kein Verzeichnis) ist
  if (!fs.existsSync(filePath) || !fs.lstatSync(filePath).isFile()) {
    return res.status(404).json({ error: "Datei nicht gefunden" });
  }

  // Dateiinhalt auslesen und als Text senden
  fs.readFile(filePath, "utf8", (err, data) => {
    if (err) {
      console.error("Fehler beim Lesen der Datei:", err);
      return res.status(500).json({ error: "Interner Serverfehler" });
    }
    res.type("text/plain").send(data);
  });
});

router.get("/image{/*path}", (req, res) => {
  const filePathArray = req.params.path || [];
  const filePath = path.join(NAS_ROOT, ...filePathArray);

  if (!fs.existsSync(filePath)) {
    return res.status(404).send("Datei nicht gefunden");
  }
  
  res.sendFile(filePath);
});

module.exports = router;
const express = require("express");
const os = require('os');
const { execSync } = require('child_process');
const fs = require('fs');

const router = express.Router();

// Hilfsfunktion: Führe vcgencmd mit automatischer Pfadprüfung aus
function runVcgencmd(cmd) {
  const vcgencmdPath = '/usr/bin/vcgencmd';
  try {
    const output = execSync(`${vcgencmdPath} ${cmd}`, { encoding: 'utf-8' }).trim();
    return output || null;
  } catch (error) {
    console.error(`Error at vcgencmd '${cmd}':`, error.message);
    return null;
  }
}

function runIfExists(cmd) {
  try {
    const [bin] = cmd.split(' ');
    execSync(`which ${bin}`); // check if command exists
    return execSync(cmd, { encoding: 'utf-8' }).trim();
  } catch {
    return 'not available';
  }
}

// --- Helper: CPU-Auslastung per Core ---
// Funktion zum Ermitteln der CPU-Last nach kurzem Intervall
function getCpuUsage() {
  const cpus1 = os.cpus();

  return new Promise((resolve) => {
    setTimeout(() => {
      const cpus2 = os.cpus();
      const usage = cpus2.map((cpu2, i) => {
        const cpu1 = cpus1[i];
        const idleDiff = cpu2.times.idle - cpu1.times.idle;
        const totalDiff = Object.keys(cpu2.times).reduce((acc, key) => {
          return acc + (cpu2.times[key] - cpu1.times[key]);
        }, 0);
        const usagePercent = totalDiff ? ((totalDiff - idleDiff) / totalDiff) * 100 : 0;
        return usagePercent.toFixed(1);
      });
      // Gesamt-CPU-Last = Durchschnitt aller Cores
      const total = usage.reduce((acc, val) => acc + parseFloat(val), 0) / usage.length;
      resolve({ perCore: usage, total: total.toFixed(1) });
    }, 1000);
  });
}

// --- Helper: CPU Temperatur auslesen via vcgencmd ---
function getCpuTemp() {
  const tempRaw = runVcgencmd('measure_temp');
  if (tempRaw) {
    const match = tempRaw.match(/temp=([\d\.]+)'C/);
    if (match) return `${match[1]} °C`;
  }
  // Fallback Linux Pfad
  try {
    const tempLinux = fs.readFileSync('/sys/class/thermal/thermal_zone0/temp', 'utf-8');
    return `${(parseInt(tempLinux) / 1000).toFixed(1)} °C`;
  } catch {
    return 'unbekannt';
  }
}

// --- Helper: GPU Temperatur ---
function getGpuTemp() {
  const gpuTempRaw = runVcgencmd('measure_temp');
  if (gpuTempRaw) {
    const match = gpuTempRaw.match(/temp=([\d\.]+)'C/);
    if (match) return `${match[1]} °C`;
  }
  return 'unknown';
}

// --- Helper: GPU Info ---
function getGpuInfo() {
  // Pi 4 und neuer haben meistens VideoCore VI, genaue Details schwer
  // Versuchen wir die GPU-Speicher-Info:
  const memRaw = runVcgencmd('get_mem gpu');
  if (memRaw) {
    const match = memRaw.match(/gpu=(\d+)M/);
    if (match) return { gpuMemoryMB: parseInt(match[1], 10) };
  }
  return { gpuMemoryMB: 'unknown' };
}

// --- Helper: CPU Frequenz (aktuell, min, max) ---
function getCpuFreq() {
  let current = runVcgencmd('measure_clock arm');
  if (current) {
    current = (parseInt(current.split('=')[1], 10) / 1e6).toFixed(2) + ' MHz';
  } else {
    current = 'unknown';
  }

  // Min/Max Frequenzen sind nicht immer gesetzt, aus /sys/... auslesen
  let min = 'unbekannt', max = 'unbekannt';
  try {
    min = fs.readFileSync('/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_min_freq', 'utf-8').trim();
    max = fs.readFileSync('/sys/devices/system/cpu/cpu0/cpufreq/cpuinfo_max_freq', 'utf-8').trim();
    min = (parseInt(min, 10) / 1000).toFixed(2) + ' MHz';
    max = (parseInt(max, 10) / 1000).toFixed(2) + ' MHz';
  } catch {}
  return { current, min, max };
}

// --- Helper: Speicher-Info ---
function getMemoryInfo() {
  const totalMemMB = (os.totalmem() / (1024 * 1024)).toFixed(1);
  const freeMemMB = (os.freemem() / (1024 * 1024)).toFixed(1);
  const usedMemMB = (totalMemMB - freeMemMB).toFixed(1);
  return {
    totalMemMB,
    freeMemMB,
    usedMemMB,
  };
}

// --- Helper: Speicherplatz Partitionen ---
function getStorageInfo() {
  const df = execSync('df -h --output=source,fstype,size,used,avail,target -x tmpfs -x devtmpfs', { encoding: 'utf-8' });
  const lines = df.trim().split('\n');
  const header = lines.shift().split(/\s+/);
  const partitions = lines.map(line => {
    const parts = line.split(/\s+/);
    return {
      device: parts[0],
      fsType: parts[1],
      size: parts[2],
      used: parts[3],
      avail: parts[4],
      mountPoint: parts[5],
    };
  });
  return partitions;
}

// --- Helper: Netzwerk-Interfaces ---
function getNetworkInterfaces() {
  const netInterfaces = os.networkInterfaces();
  const result = [];

  for (const [name, infos] of Object.entries(netInterfaces)) {
    const addresses = infos.map(i => ({
      family: i.family,
      address: i.address,
      mac: i.mac,
      internal: i.internal,
    }));

    // Signalstärke bei WLAN ermitteln (falls wlan)
    let signal = 'unknown';
    if (name.startsWith('wlan')) {
      try {
        const iwconfig = execSync(`iwconfig ${name}`, { encoding: 'utf-8' });
        const match = iwconfig.match(/Signal level=(-?\d+) dBm/);
        if (match) signal = `${match[1]} dBm`;
      } catch {
        signal = 'unknown';
      }
    }

    result.push({
      interface: name,
      addresses,
      signalStrength: signal,
      status: infos.some(i => !i.internal) ? 'connected' : 'not connected',
    });
  }

  return result;
}

// --- Helper: USB-Geräte ---
function getUsbDevices() {
  try {
    const lsusb = execSync('lsusb', { encoding: 'utf-8' });
    return lsusb.trim().split('\n');
  } catch {
    return [];
  }
}

// --- Helper: GPIO-Zustand (nur grob, da systemabhängig) ---
function getGpioStatus() {
  // Einfacher Check: Wenn gpio-tool installiert
  try {
    const gpio = runIfExists('gpio readall');
    return gpio;
  } catch {
    return 'gpio-tool not available';
  }
}

// --- Helper: Kamera erkannt? ---
function checkCamera() {
  // Prüfe ob /dev/video0 existiert (typisch für USB Kamera)
  if (fs.existsSync('/dev/video0')) {
    return 'Camera detected';
  }
  // Für Pi Camera Module kann man vcgencmd prüfen
  const camStatus = runVcgencmd('get_camera');
  if (camStatus && camStatus.includes('supported=1')) {
    return camStatus;
  }
  return 'No camera detected';
}

// --- Endpoint: Hardware Infos ---
router.get('/hardware', async (req, res) => {
  const cpuUsage = await getCpuUsage();

  const cpuFreq = getCpuFreq();

  res.json({
    cpu: {
      model: os.cpus()[0].model,
      architecture: os.arch(),
      cores: os.cpus().length,
      frequency: cpuFreq,
      temperature: getCpuTemp(),
      usage: cpuUsage,
    },
    ram: getMemoryInfo(),
    storage: getStorageInfo(),
    gpu: {
      type: 'Broadcom VideoCore', // pauschal für Pi
      ...getGpuInfo(),
      temperature: getGpuTemp(),
    },
    network: getNetworkInterfaces(),
    peripherals: {
      usbDevices: getUsbDevices(),
      gpioStatus: getGpioStatus(),
      camera: checkCamera(),
    },
  });
});

// --- Endpoint: System Infos ---
router.get('/system', (req, res) => {
  // Betriebssystem Info
  const osRelease = fs.existsSync('/etc/os-release') ? fs.readFileSync('/etc/os-release', 'utf-8') : '';
  const distroMatch = osRelease.match(/^PRETTY_NAME="(.+)"$/m);
  const distro = distroMatch ? distroMatch[1] : 'unbekannt';

  // Kernel Version
  const kernelVersion = os.release();

  // Uptime
  const uptime = os.uptime();

  // Hostname
  const hostname = os.hostname();

  // Load Average
  const loadAvg = os.loadavg();

  // Anzahl Prozesse
  let processCount = 0;
  try {
    processCount = execSync('ps -e | wc -l', { encoding: 'utf-8' }).trim();
  } catch {}

  // Aktuelle Systemzeit & Zeitzone
  const now = new Date();
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  // Prozessinformationen (cpu & ram pro Prozess) – stark vereinfacht (top -b -n1)
  let processes = [];
  try {
    const topOutput = execSync('top -b -n1 -o %CPU', { encoding: 'utf-8' });
    // Parst nur erste 10 Prozesse
    const lines = topOutput.split('\n').slice(7, 17);
    processes = lines.map(line => {
      const parts = line.trim().split(/\s+/);
      return {
        pid: parts[0],
        user: parts[1],
        cpu: parts[8],
        mem: parts[9],
        command: parts.slice(11).join(' '),
      };
    });
  } catch {}

  res.json({
    os: {
      distribution: distro,
      kernelVersion,
      uptimeSeconds: uptime,
      hostname,
      loadAverage: loadAvg,
      runningProcesses: parseInt(processCount, 10) || 0,
    },
    systemTemperatures: {
      cpu: getCpuTemp(),
      gpu: getGpuTemp(),
      case: 'unknown', // kein standardmäßiger Sensor
    },
    processes,
    dateTime: {
      now: now.toISOString(),
      timezone,
    },
  });
});

// --- Endpoint: Energie & Stromversorgung ---
router.get('/power', (req, res) => {
  const voltRaw = runVcgencmd('measure_volts core');
  const voltage = voltRaw ? voltRaw.split('=')[1] : 'unbekannt';

  const throttledRaw = runVcgencmd('get_throttled');
  const throttled = throttledRaw || '';

  const batteryStatus = 'not available';

  res.json({
    voltage,
    throttled,
    batteryStatus,
  });
});

// --- Endpoint: Netzwerk & Verbindungen ---
router.get('/network', (req, res) => {
  // Aktive TCP Verbindungen (netstat -tn)
  let tcpConnections = [];
  try {
    const tcpRaw = execSync('netstat -tn', { encoding: 'utf-8' });
    tcpConnections = tcpRaw.split('\n').slice(2).map(line => line.trim().split(/\s+/)).filter(a => a.length >= 6);
  } catch {}

  // Aktive UDP Verbindungen (netstat -un)
  let udpConnections = [];
  try {
    const udpRaw = execSync('netstat -un', { encoding: 'utf-8' });
    udpConnections = udpRaw.split('\n').slice(2).map(line => line.trim().split(/\s+/)).filter(a => a.length >= 6);
  } catch {}

  // Offene Ports (ss -tuln)
  let openPorts = [];
  try {
    const portsRaw = execSync('ss -tuln', { encoding: 'utf-8' });
    openPorts = portsRaw.split('\n').slice(1).map(line => line.trim());
  } catch {}

  // Firewall Status (ufw status)
  const firewallStatus = runIfExists('sudo ufw status');

  // SSH Verbindungen (grep sshd im Prozess)
  let sshConnections = [];
  try {
    const sshRaw = execSync("ss -tp | grep sshd", { encoding: 'utf-8' });
    sshConnections = sshRaw.split('\n').filter(Boolean);
  } catch {}

  res.json({
    tcpConnections,
    udpConnections,
    openPorts,
    firewallStatus,
    sshConnections,
  });
});

// --- Endpoint: Benutzer & Sicherheit ---
router.get('/security', (req, res) => {
  // Angemeldete Benutzer
  let loggedInUsers = [];
  try {
    const whoRaw = execSync('who', { encoding: 'utf-8' });
    loggedInUsers = whoRaw.trim().split('\n').map(line => {
      const parts = line.split(/\s+/);
      return {
        user: parts[0],
        terminal: parts[1],
        loginTime: parts[2] + ' ' + parts[3],
        host: parts[4] || '',
      };
    });
  } catch {}

  // Letzte Login-Versuche (lastb oder last)
  let lastLogins = [];
  try {
    const lastRaw = execSync('last -n 10', { encoding: 'utf-8' });
    lastLogins = lastRaw.trim().split('\n').map(line => {
      const parts = line.split(/\s+/);
      return {
        user: parts[0],
        terminal: parts[1],
        host: parts[2],
        loginTime: parts.slice(3, 8).join(' '),
        duration: parts[8] || '',
      };
    });
  } catch {}

  // Laufende Dienste / Daemons (systemctl list-units --type=service --state=running)
  let runningServices = [];
  try {
    const servicesRaw = execSync('systemctl list-units --type=service --state=running --no-pager', { encoding: 'utf-8' });
    runningServices = servicesRaw.split('\n').slice(1).map(line => {
      const parts = line.trim().split(/\s+/);
      return {
        name: parts[0],
        load: parts[1],
        active: parts[2],
        sub: parts[3],
        description: parts.slice(4).join(' '),
      };
    }).filter(s => s.name);
  } catch {}

  res.json({
    loggedInUsers,
    lastLogins,
    runningServices,
  });
});

module.exports = router;
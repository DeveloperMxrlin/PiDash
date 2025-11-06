# PiDash  
A dashboard application for monitoring and managing Raspberry Pi systems (frontend + backend).

## 🚀 Project Overview  
PiDash is a full‑stack dashboard solution designed to help you monitor, control and visualise data from one or multiple Raspberry Pi devices.  
It consists of:  
- A **frontend** built with React (or your chosen framework) to display real‑time stats, charts and controls.  
- A **backend** built with Node.js (or your chosen technology) to communicate with the Pi devices, aggregate data, and serve the frontend.

## 🧩 Features  
- Real‑time system monitoring (CPU, memory, disk, network)  
- Control commands (e.g., reboot device, run script)  
- Responsive frontend that works on desktop and mobile  
- Modular architecture: easily add new data sources or Raspberry Pi nodes  
- Clean design and user‑friendly interface

## 🛠 Tech Stack  
- Frontend: React, CSS (or Tailwind CSS), Chart.js (or similar)  
- Backend: Node.js + Express (or similar framework)  
- Data communication: WebSocket or REST API  

## 🧭 Getting Started  
### Prerequisites  
- Node.js (v14+ recommended)  
- npm or yarn  
- Raspberry Pi devices configured and network‑accessible  

### Installation  
```bash
# Clone the repository
git clone https://github.com/DeveloperMxrlin/PiDash.git
cd PiDash

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

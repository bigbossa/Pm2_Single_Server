# PM2 Multi-Application Management System

A comprehensive PM2-managed application ecosystem featuring a proxy server, dashboard, and multiple application backends and frontends.

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- PM2 (`npm install -g pm2`)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd pm2
```

2. Install root dependencies:
```bash
npm install
```

3. Install dependencies for each application:
```bash
# Proxy
cd proxy && npm install && cd ..

# Dashboard
cd dashboard && npm install && cd ..

# Install dependencies for your apps in ./app/
```

### Running the Applications

Start all applications using PM2:
```bash
pm2 start ecosystem.config.js
```

Or use the production configuration:
```bash
pm2 start ecosystem.prod.js
```

## 📁 Project Structure

```
pm2/
├── proxy/              # Main proxy server (Port 3000)
├── dashboard/          # PM2 Dashboard UI (Port 1000)
├── app/               # Application directory
│   ├── homecare/      # HomeCare application
│   │   ├── server/    # Backend (Port 2001)
│   │   └── frontend   # Frontend (Port 1001)
│   ├── react-tsx-repair-system/  # Repair System (Port 1002)
│   └── AutoPO/        # AutoPO Backend (Port 1003)
├── logs/              # Application logs
└── ecosystem.config.js # PM2 configuration
```

## 🔧 Applications

### Proxy Server (Port 3000)
Main entry point that routes traffic to all applications:
- `/api` → Backend API (Port 2001)
- `/homecare` → HomeCare Frontend (Port 1001) with Vite HMR support
- `/repair` → Repair System (Port 1002) Next.js
- `/autopo` → AutoPO System (Port 1003)
- `/dashboard` → PM2 Dashboard (Port 1000)

### Dashboard (Port 1000)
Web-based dashboard for monitoring PM2 applications, built with React, TypeScript, and Vite. Integrates with Gemini AI for insights.

See [dashboard/README.md](dashboard/README.md) for details.

### HomeCare Application
- **Backend** (Port 2001): Express.js API server
- **Frontend** (Port 1001): Vite development server

### Repair System (Port 1002)
Next.js application for repair management.

### AutoPO (Port 1003)
Express.js backend for automated purchase order processing.

## 📋 PM2 Commands

```bash
# Start all apps
pm2 start ecosystem.config.js

# View status
pm2 status

# View logs
pm2 logs

# View specific app logs
pm2 logs proxy
pm2 logs dashboard

# Restart all
pm2 restart all

# Stop all
pm2 stop all

# Delete all processes
pm2 delete all

# Monitor
pm2 monit
```

## 🌐 Access Points

- **Main Proxy**: http://localhost:3000
- **Dashboard**: http://localhost:1000 or http://localhost:3000/dashboard
- **HomeCare Frontend**: http://localhost:3000/homecare
- **Repair System**: http://localhost:3000/repair
- **AutoPO**: http://localhost:3000/autopo
- **API**: http://localhost:3000/api

## 🔑 Environment Variables

Create `.env` files in respective application directories as needed:

### Dashboard
- `GEMINI_API_KEY`: Your Gemini API key (see [dashboard/.env.local](dashboard/.env.local))

## ⚙️ Configuration

The `ecosystem.config.js` file defines all PM2 application configurations including:
- Process names
- Working directories
- Entry scripts
- Environment variables
- Auto-restart policies
- Memory limits

## 📝 Development

### Adding a New Application

1. Add your application to the `./app/` directory
2. Update `ecosystem.config.js` with the new application configuration
3. Add proxy route in `proxy/index.js` if needed
4. Restart PM2: `pm2 restart ecosystem.config.js`

### Production Deployment

Use the production configuration:
```bash
pm2 start ecosystem.prod.js
pm2 save
pm2 startup
```

## 🐛 Troubleshooting

- Check application logs: `pm2 logs [app-name]`
- Check PM2 status: `pm2 status`
- Restart specific app: `pm2 restart [app-name]`
- View real-time monitoring: `pm2 monit`

## 📄 License

ISC

## 👤 Author

Your Name

---

For dashboard-specific documentation, see [dashboard/README.md](dashboard/README.md)

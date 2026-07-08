# NEXUS.SPORTS - Tournament Management System

A professional sports tournament management platform with role-based access control, real-time match tracking, and comprehensive analytics.

## 🚀 Features
- **Multi-Role Authentication**: Super Admin, Organizer, Manager, Coach, Player, Referee, Spectator
- **Tournament Management**: Create, manage, and track multiple tournaments
- **Team & Player Management**: Complete roster management and statistics
- **Match Scheduling**: Automated fixtures and real-time score updates
- **Live Analytics**: Dashboards, standings, and performance metrics
- **Instant Registration**: No OTP verification - immediate access

## 🛠 Tech Stack
- **Frontend**: React.js (Vite), TailwindCSS, Recharts, Framer Motion, Lucide Icons
- **Backend**: Node.js, Express.js, MongoDB, Mongoose, JWT Authentication
- **Auth**: bcrypt password hashing, session management, role-based access

## 📋 Prerequisites
- Node.js 18+ installed
- MongoDB running locally on port 27017
- Git for cloning (optional)

## ⚡ Quick Setup

### 1. Clone & Install
```bash
git clone <repository-url>
cd "Sports Tournement"
npm run install:all
```

### 2. Environment Setup
```bash
# Copy environment file
cp backend/.env.example backend/.env

# Edit backend/.env if needed (default settings work for local development)
```

### 3. Database Setup
```bash
# Start MongoDB (if not running)
mongod

# Seed demo data (recommended)
npm run seed
```

### 4. Run Application
```bash
# Start both frontend and backend
npm run dev

# Or start separately:
npm run server  # Backend on port 5000
npm run client  # Frontend on port 5173
```

## 🌐 Access Points
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/api/health

## 🔑 Demo Credentials

All demo accounts use password: **password123**

| Role | Email | Access Level |
|------|-------|-------------|
| Super Admin | admin@nexus.sports | Full system access |
| Organizer | organizer@nexus.sports | Tournament management |
| Manager | manager@nexus.sports | Team management |
| Coach | coach@nexus.sports | Team coaching |
| Player | player@nexus.sports | Player dashboard |
| Referee | referee@nexus.sports | Match officiating |
| Spectator | spectator@nexus.sports | View tournaments |

## 📊 Demo Data Included
- **5 Tournaments**: Football, Cricket, Esports, Basketball, Tennis
- **64 Teams**: Across all tournaments
- **264 Players**: Complete rosters with stats
- **20 Matches**: Scheduled and completed matches
- **24 Standings**: Tournament leaderboards
- **Finance Records**: Payments, sponsorships, expenses

## 🔧 Development Commands

```bash
# Install all dependencies
npm run install:all

# Database operations
npm run seed          # Import demo data
npm run data:destroy  # Clear all data

# Development
npm run dev           # Start both servers
npm run server        # Backend only
npm run client        # Frontend only

# Production
npm run build         # Build frontend
```

## 📁 Project Structure
```
Sports Tournement/
├── backend/                 # Node.js API server
│   ├── controllers/         # Route handlers
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth & validation
│   ├── utils/              # Helpers & seeders
│   └── server.js           # Main server file
├── frontend/                # React.js application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   └── services/       # API services
│   └── public/             # Static assets
└── package.json            # Root package configuration
```

## 🔐 Authentication System

### Features
- **Instant Registration**: No email verification required
- **Role-Based Access**: 7 distinct user roles
- **JWT Sessions**: Secure token-based authentication
- **Multi-Device Support**: Session management across devices
- **Password Security**: bcrypt hashing with salt

### Registration Flow
1. User selects role during signup
2. Account created instantly with email verified
3. Auto-login with JWT token
4. Redirect to dashboard based on role

## 🚀 Deployment Notes

### Environment Variables
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/nexussports
JWT_SECRET=changeme
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Production Setup
1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Configure production MongoDB URI
4. Set appropriate `CLIENT_URL`
5. Ensure HTTPS in production

## 🐛 Troubleshooting

### Common Issues
- **Port conflicts**: Change ports in vite.config.js or server.js
- **MongoDB connection**: Ensure MongoDB is running on 127.0.0.1:27017
- **CORS errors**: Check CLIENT_URL matches frontend URL
- **Auth errors**: Verify JWT_SECRET is set

### Reset Database
```bash
npm run data:destroy
npm run seed
```


**NEXUS.SPORTS** © 2026 - Professional Tournament Management Platform

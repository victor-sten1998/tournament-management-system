import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import helmet from 'helmet';
import mdbVite from 'mdb-vite';
import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import tournamentRoutes from './routes/tournamentRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import playerRoutes from './routes/playerRoutes.js';
import matchRoutes from './routes/matchRoutes.js';
import standingsRoutes from './routes/standingsRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import reportsRoutes from './routes/reportsRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import communicationRoutes from './routes/communicationRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import bracketRoutes from './routes/bracketRoutes.js';
import fixtureBoardRoutes from './routes/fixtureBoardRoutes.js';
import certificateRoutes from './routes/certificateRoutes.js';
import financeRoutes from './routes/financeRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import controlTowerRoutes from './routes/controlTowerRoutes.js';

dotenv.config();
connectDB();
mdbVite();

const app = express();
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(limiter);
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

app.get('/', (req, res) => res.json({ message: 'NEXUS.SPORTS API v2.0 ✓', status: 'online' }));
app.get('/api/health', (req, res) => res.json({ status: 'healthy', timestamp: new Date().toISOString() }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/standings', standingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/communication', communicationRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/brackets', bracketRoutes);
app.use('/api/fixtures', fixtureBoardRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/control-tower', controlTowerRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 NEXUS.SPORTS API running on port ${PORT} [${process.env.NODE_ENV}]\n`);
});

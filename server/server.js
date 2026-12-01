import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import mongoose from 'mongoose';
import { optionalAuth, requireAuth, getJwtSecret } from './middleware/auth.js';
import { ensureSeededPasswords } from './utils/authSeed.js';

// Route Imports
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import questionsRouter from './routes/questions.js';
import answersRouter from './routes/answers.js';
import votesRouter from './routes/votes.js';
import commentsRouter from './routes/comments.js';
import tagsRouter from './routes/tags.js';
import notificationsRouter from './routes/notifications.js';
import flagsRouter from './routes/flags.js';
import communitiesRouter from './routes/communities.js';
import uploadRouter from './routes/upload.js';
import adminRouter from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middlewares
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
}));
const configuredOrigins = [process.env.CLIENT_URL, process.env.APP_URL, process.env.SITE_URL]
  .filter(Boolean)
  .flatMap((val) => val.split(','))
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = Array.from(new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  ...configuredOrigins,
]));

app.use(cors({
  origin: function (origin, callback) {
    const cleanOrigin = origin ? origin.replace(/\/$/, '') : '';
    if (!cleanOrigin || allowedOrigins.includes(cleanOrigin) || cleanOrigin.startsWith('http://localhost:') || cleanOrigin.startsWith('http://127.0.0.1:')) {
      callback(null, true);
    } else {
      callback(new Error('CORS not allowed'));
    }
  },
  credentials: true
}));
app.use(express.json());

const isDemoAuthEnabled = () =>
  process.env.NODE_ENV !== 'production' && process.env.ENABLE_DEMO_AUTH === 'true';

// Basic Health Check (Unauthenticated)
const sendHealthResponse = (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: isDbConnected ? 'healthy' : 'degraded',
    database: isDbConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString(),
    authMode: 'jwt',
    demoAuthEnabled: isDemoAuthEnabled(),
  });
};

app.get('/health', sendHealthResponse);
app.get('/api/health', sendHealthResponse);

// Mount All API Routes
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/votes', requireAuth, votesRouter);
app.use('/api/questions/:questionId/answers', requireAuth, answersRouter);
app.use('/api/answers', requireAuth, answersRouter);
app.use('/api/comments', requireAuth, commentsRouter);
app.use('/api/questions', questionsRouter);
app.use('/api/tags', optionalAuth, tagsRouter);
app.use('/api/notifications', requireAuth, notificationsRouter);
app.use('/api/flags', requireAuth, flagsRouter);
app.use('/api/communities', communitiesRouter);
app.use('/api/upload', requireAuth, uploadRouter);
app.use('/api/admin', adminRouter);

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve static client build if present in production
const clientDist = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path === '/health') {
      return next();
    }
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// API 404 Fallback
app.use('/api/*', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Start server and connect to MongoDB
const startServer = async () => {
  getJwtSecret();
  await connectDB();
  if (isDemoAuthEnabled()) {
    await ensureSeededPasswords();
  }
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[DevAsk Server] Running on http://0.0.0.0:${PORT}`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;

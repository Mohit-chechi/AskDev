import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import { devAuth } from './middleware/devAuth.js';

// Route Imports
import usersRouter from './routes/users.js';
import questionsRouter from './routes/questions.js';
import answersRouter from './routes/answers.js';
import votesRouter from './routes/votes.js';
import commentsRouter from './routes/comments.js';
import tagsRouter from './routes/tags.js';
import notificationsRouter from './routes/notifications.js';
import flagsRouter from './routes/flags.js';
import communitiesRouter from './routes/communities.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middlewares
app.use(helmet());
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:') || origin.startsWith('http://127.0.0.1:')) {
      callback(null, true);
    } else {
      callback(new Error('CORS not allowed'));
    }
  },
  credentials: true
}));
app.use(express.json());

// Basic Health Check (Unauthenticated)
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    demoUser: process.env.DEV_USER_EMAIL || 'developer@example.com'
  });
});

// Mount All API Routes with devAuth
app.use('/api/users', devAuth, usersRouter);
app.use('/api/votes', devAuth, votesRouter);
app.use('/api/questions/:questionId/answers', devAuth, answersRouter);
app.use('/api/answers', devAuth, answersRouter);
app.use('/api/comments', devAuth, commentsRouter);
app.use('/api/questions', devAuth, questionsRouter);
app.use('/api/tags', devAuth, tagsRouter);
app.use('/api/notifications', devAuth, notificationsRouter);
app.use('/api/flags', devAuth, flagsRouter);
app.use('/api/communities', devAuth, communitiesRouter);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[Unhandled Server Error]:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

// Connect to MongoDB and listen
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[DevAsk Server] Running on http://localhost:${PORT}`);
    console.log(`[DevAsk Server] Active Dev Identity: ${process.env.DEV_USER_EMAIL || 'developer@example.com'}`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;

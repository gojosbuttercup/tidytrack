import express from 'express';
import cors from 'cors';
import { databaseReady } from './config/db.js';
import taskRoutes from './routes/taskRoutes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'tidytrack-api', database: databaseReady() ? 'connected' : 'disconnected' });
});

app.use('/api/tasks', taskRoutes);
app.use(notFound);
app.use(errorHandler);

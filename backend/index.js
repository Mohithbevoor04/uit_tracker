import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from '../database/pool.js';
import { ensureDatabaseReady } from '../database/init.js';
import authRoutes from './routes/auth.js';
import usersRoutes from './routes/users.js';
import projectsRoutes from './routes/projects.js';
import timesheetsRoutes from './routes/timesheets.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const app = express();
const PORT = Number(process.env.API_PORT || 4000);
const frontendDistDir = path.resolve(__dirname, '..', 'frontend', 'dist');

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS server_time');
    res.json({ ok: true, database: 'postgresql', time: result.rows[0].server_time });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Modular API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/timesheets', timesheetsRoutes);

// Serve built frontend static files on port 4000 if frontend/dist exists
if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
      return res.sendFile(path.join(frontendDistDir, 'index.html'));
    }
    next();
  });
}

ensureDatabaseReady()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`AXA Tracker Backend API connected to PostgreSQL on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize PostgreSQL connection:', err.message);
    process.exit(1);
  });

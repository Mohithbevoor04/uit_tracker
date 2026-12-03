import { Router } from 'express';
import { pool } from '../../database/pool.js';
import { mapUserRow } from '../utils/mappers.js';

const router = Router();

// GET /api/users
router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users ORDER BY id ASC');
    res.json({ ok: true, users: rows.map(mapUserRow) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;

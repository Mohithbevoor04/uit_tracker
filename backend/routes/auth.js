import { Router } from 'express';
import { pool } from '../../database/pool.js';
import { verifyPassword } from '../../database/init.js';
import { mapUserRow } from '../utils/mappers.js';

const router = Router();

// POST /api/auth/login (supports Corporate Email OR Employee ID)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ ok: false, error: 'Email or Employee ID and password are required.' });
    }
    const identifier = String(email).trim();
    const { rows } = await pool.query(
      'SELECT * FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(employee_id) = LOWER($1)',
      [identifier]
    );
    if (rows.length === 0 || !verifyPassword(String(password), rows[0].password_hash)) {
      return res.status(401).json({ ok: false, error: 'Invalid credentials. Check Email / Employee ID and password.' });
    }
    res.json({ ok: true, user: mapUserRow(rows[0]) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;

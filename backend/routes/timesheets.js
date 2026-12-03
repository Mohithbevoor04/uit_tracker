import { Router } from 'express';
import { pool } from '../../database/pool.js';

const router = Router();
const MAX_DAILY_HOURS = 7.5;

// GET /api/timesheets
router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM monthly_timesheets');
    const map = {};
    rows.forEach((r) => {
      map[`${r.user_id}::${r.month_key}`] = {
        status: r.status,
        rows: r.rows || [],
        updatedAt: r.updated_at ? String(r.updated_at).slice(0, 10) : ''
      };
    });
    res.json({ ok: true, monthlyTimesheets: map });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// PUT /api/timesheets/:userId/:monthKey (enforces 7.5h/day cap on submission)
router.put('/:userId/:monthKey', async (req, res) => {
  try {
    const { userId, monthKey } = req.params;
    const { status = 'Draft', rows = [] } = req.body || {};

    if (status === 'Submitted') {
      const dailyTotals = {};
      rows.forEach((r) => {
        Object.entries(r.dailyHours || {}).forEach(([iso, hrs]) => {
          dailyTotals[iso] = (dailyTotals[iso] || 0) + (Number(hrs) || 0);
        });
      });
      const violations = Object.entries(dailyTotals).filter(([, hrs]) => hrs > MAX_DAILY_HOURS);
      if (violations.length > 0) {
        return res.status(400).json({
          ok: false,
          error: `Daily working hours exceed ${MAX_DAILY_HOURS}h limit on: ${violations
            .map(([d, h]) => `${d} (${h}h)`)
            .join(', ')}`
        });
      }
    }

    const result = await pool.query(
      `INSERT INTO monthly_timesheets (user_id, month_key, status, rows, updated_at)
       VALUES ($1, $2, $3, $4, CURRENT_DATE)
       ON CONFLICT (user_id, month_key)
       DO UPDATE SET status = EXCLUDED.status, rows = EXCLUDED.rows, updated_at = CURRENT_DATE
       RETURNING *`,
      [userId, monthKey, status === 'Submitted' ? 'Submitted' : 'Draft', JSON.stringify(rows)]
    );

    res.json({
      ok: true,
      sheet: {
        status: result.rows[0].status,
        rows: result.rows[0].rows,
        updatedAt: String(result.rows[0].updated_at).slice(0, 10)
      }
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;

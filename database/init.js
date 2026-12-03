import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import pg from 'pg';
import dotenv from 'dotenv';
import { getDbConfig, pool } from './pool.js';
import {
  TEAM_USERS,
  INITIAL_PROJECTS_DATA,
  INITIAL_MONTHLY_TIMESHEETS_DATA
} from '../frontend/src/data/teamDirectory.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const keyBuf = Buffer.from(key, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

async function createDatabaseIfMissing() {
  const targetDb = process.env.PGDATABASE || 'uit_tracker';
  if (!/^[a-zA-Z0-9_]+$/.test(targetDb)) {
    throw new Error(`Invalid PGDATABASE identifier: ${targetDb}`);
  }
  const adminClient = new pg.Client(getDbConfig('postgres'));
  await adminClient.connect();
  try {
    const res = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [targetDb]);
    if (res.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE ${targetDb}`);
      console.log(`Created PostgreSQL database "${targetDb}"`);
    }
  } finally {
    await adminClient.end();
  }
}

export async function ensureDatabaseReady() {
  if (!process.env.DATABASE_URL) {
    await createDatabaseIfMissing();
  }

  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schemaSql);

  await pool.query("DELETE FROM users WHERE id IN ('USR-001', 'USR-002', 'USR-003', 'USR-004')");

  for (const u of TEAM_USERS) {
    await pool.query(
      `INSERT INTO users (id, employee_id, name, email, password_hash, role, role_label, department, assigned_project_codes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (id) DO UPDATE SET
         employee_id = EXCLUDED.employee_id,
         name = EXCLUDED.name,
         email = EXCLUDED.email,
         role = EXCLUDED.role,
         role_label = EXCLUDED.role_label,
         department = EXCLUDED.department,
         assigned_project_codes = EXCLUDED.assigned_project_codes`,
      [
        u.id,
        u.employeeId,
        u.name,
        u.email,
        hashPassword(u.password),
        u.role,
        u.roleLabel,
        u.department,
        u.assignedProjectCodes
      ]
    );
  }
  console.log(`Synced ${TEAM_USERS.length} users (1 Delivery Lead + 33 Team Members) in PostgreSQL.`);

  for (const p of INITIAL_PROJECTS_DATA) {
    await pool.query(
      `INSERT INTO projects (
        id, project_code, project_name, business_unit, geo, partner, business,
        status, project_type, sow_status, currency, sow_value, sow_value_eur,
        total_cost, total_cost_eur, start_date, end_date, pm, tech_lead,
        assigned_members, total_fte, fte_benefited, inflight_fte,
        department_costs, target_fulfillment_pct, utilization_pct, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13,
        $14, $15, $16, $17, $18, $19,
        $20, $21, $22, $23,
        $24, $25, $26, $27
      ) ON CONFLICT (id) DO UPDATE SET
        pm = EXCLUDED.pm,
        tech_lead = EXCLUDED.tech_lead,
        assigned_members = EXCLUDED.assigned_members`,
      [
        p.id,
        p.projectCode,
        p.projectName,
        p.businessUnit,
        p.geo,
        p.partner,
        p.business,
        p.status,
        p.projectType,
        p.sowStatus,
        p.currency,
        p.sowValue,
        p.sowValueEur,
        p.totalCost,
        p.totalCostEur,
        p.startDate,
        p.endDate,
        p.pm,
        p.techLead,
        p.assignedMembers,
        p.totalFte,
        p.fteBenefited,
        p.inflightFte,
        JSON.stringify(p.departmentCosts),
        p.targetFulfillmentPct,
        p.utilizationPct,
        p.updatedAt
      ]
    );
  }

  for (const [key, sheet] of Object.entries(INITIAL_MONTHLY_TIMESHEETS_DATA)) {
    const [userId, monthKey] = key.split('::');
    await pool.query(
      `INSERT INTO monthly_timesheets (user_id, month_key, status, rows)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, month_key) DO NOTHING`,
      [userId, monthKey, sheet.status, JSON.stringify(sheet.rows)]
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  ensureDatabaseReady()
    .then(() => {
      console.log('PostgreSQL initialization completed successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('PostgreSQL initialization failed:', err.message);
      process.exit(1);
    });
}

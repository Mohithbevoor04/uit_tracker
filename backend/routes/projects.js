import { Router } from 'express';
import { pool } from '../../database/pool.js';
import { mapProjectRow } from '../utils/mappers.js';

const router = Router();

// GET /api/projects
router.get('/', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM projects ORDER BY created_at DESC, id DESC');
    res.json({ ok: true, projects: rows.map(mapProjectRow) });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/projects (continuous sequence across UKI and Non-UKI)
router.post('/', async (req, res) => {
  const client = await pool.connect();
  try {
    const p = req.body;
    await client.query('BEGIN');

    const seqRes = await client.query('SELECT project_code FROM projects');
    const maxSeq = seqRes.rows.reduce((max, row) => {
      const m = row.project_code?.match(/(\d+)$/);
      return Math.max(max, m ? parseInt(m[1], 10) : 0);
    }, 0);
    const nextSeq = Math.max(maxSeq, seqRes.rows.length) + 1;

    const geoUpper = String(p.geo || '').toUpperCase();
    const isUki = geoUpper.includes('UKI') && !geoUpper.includes('NON');
    const prefix = isUki ? 'DAAS-IA-UKI' : 'DAAS-IA-NUKI';
    const projectCode = `${prefix}-${String(nextSeq).padStart(3, '0')}`;
    const projectId = `PRJ-AXA-2026-${String(nextSeq).padStart(3, '0')}`;
    const status = p.status === 'Closed' ? 'Closed' : 'In Flight';

    const insertRes = await client.query(
      `INSERT INTO projects (
        id, project_code, project_name, business_unit, geo, partner, business,
        status, project_type, sow_status, currency, sow_value, sow_value_eur,
        total_cost, total_cost_eur, start_date, end_date, pm, tech_lead,
        assigned_members, total_fte, fte_benefited, inflight_fte,
        department_costs, target_fulfillment_pct, utilization_pct, full_details, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13,
        $14, $15, $16, $17, $18, $19,
        $20, $21, $22, $23,
        $24, $25, $26, $27, CURRENT_DATE
      ) RETURNING *`,
      [
        projectId,
        projectCode,
        p.projectName || `Project ${projectCode}`,
        p.businessUnit || 'DAAS-IA',
        p.geo || 'Non-UKI',
        p.partner || 'AXA Health International',
        p.business || 'CFS',
        status,
        p.projectType || 'Staff Aug',
        p.sowStatus || 'Signed',
        p.currency || 'EUR',
        Number(p.sowValue) || 0,
        Number(p.sowValueEur) || 0,
        Number(p.totalCost) || 0,
        Number(p.totalCostEur) || 0,
        p.startDate || null,
        p.endDate || null,
        p.pm || 'Unassigned',
        p.techLead || 'Unassigned',
        p.assignedMembers || [],
        Number(p.totalFte) || 0,
        Number(p.fteBenefited) || 0,
        status === 'Closed' ? 0 : Number(p.inflightFte ?? p.totalFte) || 0,
        JSON.stringify(p.departmentCosts || { cnt: 0, ai: 0, ia: 0 }),
        Number(p.targetFulfillmentPct) || 94.0,
        Number(p.utilizationPct) || 88.5,
        p.fullDetails ? JSON.stringify(p.fullDetails) : null
      ]
    );

    const phases = p.fullDetails?.projectSchedule || [];
    for (let i = 0; i < phases.length; i++) {
      const ph = phases[i];
      await client.query(
        `INSERT INTO project_schedules (
          project_id, phase_order, phase_name, start_date, end_date, owner,
          status, approval_applicable, approved, not_required
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          projectId,
          i,
          ph.phase,
          ph.startDate || null,
          ph.endDate || null,
          ph.owner || '',
          ph.status || 'Not Started',
          Boolean(ph.approvalApplicable),
          Boolean(ph.approved),
          Boolean(ph.notRequired)
        ]
      );
    }

    const artifacts = p.fullDetails?.projectArtifacts || [];
    for (const art of artifacts) {
      await client.query(
        `INSERT INTO project_artifacts (project_id, name, url, updated_by, updated_date)
         VALUES ($1, $2, $3, $4, $5)`,
        [projectId, art.name, art.url || '', art.updatedBy || '', art.updatedDate || null]
      );
    }

    const ext = p.fullDetails?.projectExtension;
    if (ext) {
      await client.query(
        `INSERT INTO project_extensions (
          project_id, has_extension, extension_reason, extension_days,
          additional_budget, approval_status, requested_by, target_end_date, extension_rate_table
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          projectId,
          Boolean(ext.hasExtension),
          ext.extensionReason || '',
          Number(ext.extensionDays) || 0,
          Number(ext.additionalBudget) || 0,
          ext.approvalStatus || 'Pending Review',
          ext.requestedBy || '',
          ext.targetEndDate || null,
          JSON.stringify(ext.extensionRateTable || [])
        ]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ ok: true, project: mapProjectRow(insertRes.rows[0]) });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ ok: false, error: err.message });
  } finally {
    client.release();
  }
});

// DELETE /api/projects/:id
router.delete('/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM projects WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;

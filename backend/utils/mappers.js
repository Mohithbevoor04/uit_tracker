export function mapProjectRow(r) {
  return {
    id: r.id,
    projectCode: r.project_code,
    projectName: r.project_name,
    businessUnit: r.business_unit,
    geo: r.geo,
    partner: r.partner,
    business: r.business,
    status: r.status,
    projectType: r.project_type,
    sowStatus: r.sow_status,
    currency: r.currency,
    sowValue: Number(r.sow_value),
    sowValueEur: Number(r.sow_value_eur),
    totalCost: Number(r.total_cost),
    totalCostEur: Number(r.total_cost_eur),
    startDate: r.start_date ? String(r.start_date).slice(0, 10) : '',
    endDate: r.end_date ? String(r.end_date).slice(0, 10) : '',
    pm: r.pm,
    techLead: r.tech_lead,
    assignedMembers: r.assigned_members || [],
    totalFte: Number(r.total_fte),
    fteBenefited: Number(r.fte_benefited),
    inflightFte: Number(r.inflight_fte),
    departmentCosts: r.department_costs || { cnt: 0, ai: 0, ia: 0 },
    targetFulfillmentPct: Number(r.target_fulfillment_pct),
    utilizationPct: Number(r.utilization_pct),
    updatedAt: r.updated_at ? String(r.updated_at).slice(0, 10) : '',
    fullDetails: r.full_details || null
  };
}

export function mapUserRow(u) {
  return {
    id: u.id,
    employeeId: u.employee_id,
    name: u.name,
    email: u.email,
    role: u.role,
    roleLabel: u.role_label,
    department: u.department,
    assignedProjectCodes: u.assigned_project_codes || []
  };
}

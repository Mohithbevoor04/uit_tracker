-- PostgreSQL Schema for AXA Project Management & Timesheet Tracker

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(32) PRIMARY KEY,
  employee_id VARCHAR(32) UNIQUE,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(32) NOT NULL CHECK (role IN ('delivery_lead', 'employee')),
  role_label VARCHAR(80) NOT NULL,
  department VARCHAR(80) NOT NULL,
  assigned_project_codes TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS employee_id VARCHAR(32) UNIQUE;

CREATE TABLE IF NOT EXISTS projects (
  id VARCHAR(40) PRIMARY KEY,
  project_code VARCHAR(40) UNIQUE NOT NULL,
  project_name VARCHAR(200) NOT NULL,
  business_unit VARCHAR(40) NOT NULL DEFAULT 'DAAS-IA',
  geo VARCHAR(40) NOT NULL,
  partner VARCHAR(120) NOT NULL,
  business VARCHAR(40) NOT NULL DEFAULT 'CFS',
  status VARCHAR(20) NOT NULL CHECK (status IN ('In Flight', 'Closed')),
  project_type VARCHAR(60) NOT NULL,
  sow_status VARCHAR(60) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'EUR',
  sow_value NUMERIC(14, 2) NOT NULL DEFAULT 0,
  sow_value_eur NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_cost NUMERIC(14, 2) NOT NULL DEFAULT 0,
  total_cost_eur NUMERIC(14, 2) NOT NULL DEFAULT 0,
  start_date DATE,
  end_date DATE,
  pm VARCHAR(120),
  tech_lead VARCHAR(120),
  assigned_members TEXT[] NOT NULL DEFAULT '{}',
  total_fte NUMERIC(6, 2) NOT NULL DEFAULT 0,
  fte_benefited NUMERIC(6, 2) NOT NULL DEFAULT 0,
  inflight_fte NUMERIC(6, 2) NOT NULL DEFAULT 0,
  department_costs JSONB NOT NULL DEFAULT '{"cnt":0,"ai":0,"ia":0}'::jsonb,
  target_fulfillment_pct NUMERIC(5, 2) NOT NULL DEFAULT 94.0,
  utilization_pct NUMERIC(5, 2) NOT NULL DEFAULT 88.5,
  full_details JSONB,
  updated_at DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS project_schedules (
  id SERIAL PRIMARY KEY,
  project_id VARCHAR(40) NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  phase_order INT NOT NULL,
  phase_name VARCHAR(160) NOT NULL,
  start_date DATE,
  end_date DATE,
  owner VARCHAR(160),
  status VARCHAR(40) NOT NULL DEFAULT 'Not Started',
  approval_applicable BOOLEAN NOT NULL DEFAULT FALSE,
  approved BOOLEAN NOT NULL DEFAULT FALSE,
  not_required BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS project_artifacts (
  id SERIAL PRIMARY KEY,
  project_id VARCHAR(40) NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  updated_by VARCHAR(120),
  updated_date DATE
);

CREATE TABLE IF NOT EXISTS project_extensions (
  id SERIAL PRIMARY KEY,
  project_id VARCHAR(40) NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  has_extension BOOLEAN NOT NULL DEFAULT FALSE,
  extension_reason TEXT,
  extension_days INT NOT NULL DEFAULT 0,
  additional_budget NUMERIC(14, 2) NOT NULL DEFAULT 0,
  approval_status VARCHAR(80) NOT NULL DEFAULT 'Pending Review',
  requested_by VARCHAR(120),
  target_end_date DATE,
  extension_rate_table JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS monthly_timesheets (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(32) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  month_key VARCHAR(7) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft', 'Submitted')),
  rows JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at DATE NOT NULL DEFAULT CURRENT_DATE,
  UNIQUE (user_id, month_key)
);

CREATE INDEX IF NOT EXISTS idx_projects_code ON projects(project_code);
CREATE INDEX IF NOT EXISTS idx_timesheets_user_month ON monthly_timesheets(user_id, month_key);

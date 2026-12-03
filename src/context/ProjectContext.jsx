import React, { createContext, useContext, useState, useEffect } from 'react';

const ProjectContext = createContext(null);

// Mock Database of Users (1 Admin / Delivery Lead + 3 Employees with assigned projects)
export const MOCK_USERS_DB = [
  {
    id: 'USR-001',
    name: 'Sophie Keller',
    email: 'sophie.keller@axa.com',
    password: 'password123',
    role: 'delivery_lead',
    roleLabel: 'Delivery Lead (Admin)',
    department: 'Delivery Management',
    assignedProjectCodes: ['ALL']
  },
  {
    id: 'USR-002',
    name: 'Lucas Muller',
    email: 'lucas.muller@axa.com',
    password: 'password123',
    role: 'employee',
    roleLabel: 'IA Developer',
    department: 'Industrial Automation',
    assignedProjectCodes: ['DAAS-IA-NUKI-002', 'DAAS-IA-UKI-003', 'DAAS-IA-NUKI-004']
  },
  {
    id: 'USR-003',
    name: 'Ananya Patel',
    email: 'ananya.patel@axa.com',
    password: 'password123',
    role: 'employee',
    roleLabel: 'AI Engineer',
    department: 'Cognitive & AI',
    assignedProjectCodes: ['DAAS-IA-UKI-003', 'DAAS-IA-NUKI-002']
  },
  {
    id: 'USR-004',
    name: 'Camille Laurent',
    email: 'camille.laurent@axa.com',
    password: 'password123',
    role: 'employee',
    roleLabel: 'QA & UAT Lead',
    department: 'Quality Assurance',
    assignedProjectCodes: ['DAAS-IA-NUKI-004', 'DAAS-IA-NUKI-001']
  }
];

// Exchange rates to EUR base
export const CURRENCY_RATES_TO_EUR = {
  EUR: 1.0,
  GBP: 1.17, // 1 GBP = 1.17 EUR
  USD: 0.92, // 1 USD = 0.92 EUR
  CHF: 1.05, // 1 CHF = 1.05 EUR
  INR: 0.011 // 1 INR = 0.011 EUR
};

export const convertToEur = (amount, currency = 'EUR') => {
  const rate = CURRENCY_RATES_TO_EUR[currency] || 1.0;
  return (Number(amount) || 0) * rate;
};

// Tribe / Geo dependent Entity options
export const UKI_ENTITIES = [
  'Health',
  'Commercial',
  'Retail',
  'Finance',
  'Commercial + Retail Transversal'
];

export const NON_UKI_ENTITIES = [
  'AXA Health International',
  'AXA Germany',
  'AXA Switzerland',
  'AXA Partners',
  'Copernic & SHIP'
];

export const BUSINESS_OPTIONS = ['CFS', 'IOS', 'Internal'];

export const isUkiTribe = (tribeGeo = '') => {
  const upper = tribeGeo.toUpperCase();
  return upper.includes('UKI') && !upper.includes('NON');
};

export const getEntitiesForTribe = (tribeGeo = '') =>
  isUkiTribe(tribeGeo) ? UKI_ENTITIES : NON_UKI_ENTITIES;

// Department Categorization for Roles
export const getRoleDepartment = (roleName = '') => {
  const r = roleName.toLowerCase();
  if (
    r.includes('project manager') ||
    r.includes('business analyst') ||
    r.includes('pm') ||
    r.includes('ba')
  ) {
    return 'CNT';
  }
  if (
    r.includes('ai') ||
    r.includes('data scientist') ||
    r.includes('machine learning') ||
    r.includes('nlp')
  ) {
    return 'AI';
  }
  // All remaining roles (IA Solution Architect, IA Developer, Tester, etc.) belong to Industrial Automation
  return 'Industrial Automation';
};

// Utility to generate months between two dates
export const getMonthsBetweenDates = (startDateStr, endDateStr) => {
  if (!startDateStr || !endDateStr) return ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04'];
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  const months = [];

  const current = new Date(start.getFullYear(), start.getMonth(), 1);
  const last = new Date(end.getFullYear(), end.getMonth(), 1);

  while (current <= last) {
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, '0');
    months.push(`${year}-${month}`);
    current.setMonth(current.getMonth() + 1);
  }

  return months.length > 0 ? months : ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04'];
};

export const formatMonthLabel = (monthKey) => {
  const [year, month] = monthKey.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleString('default', { month: 'short', year: 'numeric' });
};

// Initial Projects with continuous numbering across UKI & Non-UKI and strict 2 statuses: 'In Flight' | 'Closed'
const INITIAL_PROJECTS = [
  {
    id: 'PRJ-2026-001',
    projectCode: 'DAAS-IA-NUKI-001',
    projectName: 'Claims Automation Engine DE',
    businessUnit: 'DAAS-IA',
    geo: 'Non-UKI',
    partner: 'AXA Germany',
    business: 'CFS',
    status: 'Closed',
    projectType: 'Staff Aug',
    sowStatus: 'Signed',
    currency: 'EUR',
    sowValue: 245000,
    sowValueEur: 245000,
    totalCost: 218400,
    totalCostEur: 218400,
    startDate: '2026-06-01',
    endDate: '2026-11-30',
    pm: 'Sophie Keller',
    techLead: 'Rahul Sharma',
    assignedMembers: ['Sophie Keller', 'Camille Laurent', 'Rahul Sharma'],
    totalFte: 4.5,
    fteBenefited: 4.5,
    inflightFte: 0,
    departmentCosts: {
      cnt: 73500,
      ai: 56000,
      ia: 88900
    },
    targetFulfillmentPct: 96.5,
    utilizationPct: 89.2,
    updatedAt: '2026-11-20'
  },
  {
    id: 'PRJ-2026-002',
    projectCode: 'DAAS-IA-NUKI-002',
    projectName: 'Cognitive Document Processing GBS',
    businessUnit: 'DAAS-IA',
    geo: 'Non-UKI',
    partner: 'AXA Switzerland',
    business: 'IOS',
    status: 'In Flight',
    projectType: 'Time & Material',
    sowStatus: 'Signed',
    currency: 'EUR',
    sowValue: 380000,
    sowValueEur: 380000,
    totalCost: 310500,
    totalCostEur: 310500,
    startDate: '2026-09-01',
    endDate: '2027-03-31',
    pm: 'Christian Becker',
    techLead: 'Elena Rostova',
    assignedMembers: ['Lucas Muller', 'Ananya Patel', 'Elena Rostova'],
    totalFte: 6.0,
    fteBenefited: 2.0,
    inflightFte: 4.0,
    departmentCosts: {
      cnt: 94000,
      ai: 112500,
      ia: 104000
    },
    targetFulfillmentPct: 92.0,
    utilizationPct: 86.4,
    updatedAt: '2026-11-22'
  },
  {
    id: 'PRJ-2026-003',
    projectCode: 'DAAS-IA-UKI-003',
    projectName: 'Fraud Detection AI Pipeline',
    businessUnit: 'DAAS-IA',
    geo: 'UKI',
    partner: 'Commercial',
    business: 'CFS',
    status: 'In Flight',
    projectType: 'Fixed Price',
    sowStatus: 'Signed',
    currency: 'GBP',
    sowValue: 420000,
    sowValueEur: 491400,
    totalCost: 390000,
    totalCostEur: 456300,
    startDate: '2026-11-01',
    endDate: '2027-05-31',
    pm: 'David Chen',
    techLead: 'Ananya Patel',
    assignedMembers: ['Lucas Muller', 'Ananya Patel', 'David Chen'],
    totalFte: 5.5,
    fteBenefited: 1.5,
    inflightFte: 4.0,
    departmentCosts: {
      cnt: 110000 * 1.17,
      ai: 210000 * 1.17,
      ia: 70000 * 1.17
    },
    targetFulfillmentPct: 95.0,
    utilizationPct: 91.8,
    updatedAt: '2026-11-18'
  },
  {
    id: 'PRJ-2026-004',
    projectCode: 'DAAS-IA-NUKI-004',
    projectName: 'Underwriting RPA Bot Suite',
    businessUnit: 'DAAS-IA',
    geo: 'Non-UKI',
    partner: 'AXA Partners',
    business: 'Internal',
    status: 'In Flight',
    projectType: 'Staff Aug',
    sowStatus: 'In Review',
    currency: 'EUR',
    sowValue: 195000,
    sowValueEur: 195000,
    totalCost: 172000,
    totalCostEur: 172000,
    startDate: '2026-12-01',
    endDate: '2027-04-30',
    pm: 'Sophie Keller',
    techLead: 'Lucas Muller',
    assignedMembers: ['Lucas Muller', 'Camille Laurent', 'Sophie Keller'],
    totalFte: 3.5,
    fteBenefited: 0.5,
    inflightFte: 3.0,
    departmentCosts: {
      cnt: 58000,
      ai: 32000,
      ia: 82000
    },
    targetFulfillmentPct: 88.5,
    utilizationPct: 84.0,
    updatedAt: '2026-11-15'
  },
  {
    id: 'PRJ-2026-005',
    projectCode: 'DAAS-IA-NUKI-005',
    projectName: 'Bilingual Policy Bot Assistant',
    businessUnit: 'DAAS-IA',
    geo: 'Non-UKI',
    partner: 'Copernic & SHIP',
    business: 'IOS',
    status: 'Closed',
    projectType: 'Milestone',
    sowStatus: 'Signed',
    currency: 'USD',
    sowValue: 510000,
    sowValueEur: 469200,
    totalCost: 480000,
    totalCostEur: 441600,
    startDate: '2026-04-01',
    endDate: '2026-10-31',
    pm: 'Alexander Weber',
    techLead: 'David Chen',
    assignedMembers: ['Alexander Weber', 'David Chen'],
    totalFte: 5.0,
    fteBenefited: 5.0,
    inflightFte: 0,
    departmentCosts: {
      cnt: 130000 * 0.92,
      ai: 195000 * 0.92,
      ia: 115000 * 0.92
    },
    targetFulfillmentPct: 98.2,
    utilizationPct: 93.5,
    updatedAt: '2026-11-10'
  }
];

const INITIAL_RATE_TABLE = [
  { id: 1, role: 'Tribe Lead', rateCard: 650, durationDays: 60, allocationPct: 25 },
  { id: 2, role: 'Project Manager', rateCard: 550, durationDays: 120, allocationPct: 100 },
  { id: 3, role: 'Business Analyst', rateCard: 450, durationDays: 90, allocationPct: 100 },
  { id: 4, role: 'IA Solution Architect', rateCard: 600, durationDays: 80, allocationPct: 50 },
  { id: 5, role: 'IA Developer', rateCard: 400, durationDays: 120, allocationPct: 100 },
  { id: 6, role: 'AI Engineer', rateCard: 500, durationDays: 100, allocationPct: 100 },
  { id: 7, role: 'Sr. AI Architect', rateCard: 700, durationDays: 60, allocationPct: 50 },
  { id: 8, role: 'Tester', rateCard: 350, durationDays: 60, allocationPct: 100 }
];

const INITIAL_EXTENSION_RATE_TABLE = [
  { id: 1, role: 'Tribe Lead', rateCard: 650, extensionDays: 10, allocationPct: 25 },
  { id: 2, role: 'Project Manager', rateCard: 550, extensionDays: 20, allocationPct: 50 },
  { id: 3, role: 'Business Analyst', rateCard: 450, extensionDays: 15, allocationPct: 100 },
  { id: 4, role: 'IA Solution Architect', rateCard: 600, extensionDays: 15, allocationPct: 50 },
  { id: 5, role: 'IA Developer', rateCard: 400, extensionDays: 30, allocationPct: 100 },
  { id: 6, role: 'AI Engineer', rateCard: 500, extensionDays: 25, allocationPct: 100 },
  { id: 7, role: 'Sr. AI Architect', rateCard: 700, extensionDays: 10, allocationPct: 50 },
  { id: 8, role: 'Tester', rateCard: 350, extensionDays: 15, allocationPct: 100 }
];

// Schedule Phases: Phase 0 Kickoff & Infra, Phase 1 Design, (Design Approval removed), Build, Integration, UAT, Production Impl, Hypercare, Go Live
const INITIAL_SCHEDULE_PHASES = [
  {
    id: 0,
    phase: 'Phase 0 – Project Kickoff and Infrastructure Setup',
    startDate: '2026-12-01',
    endDate: '2026-12-15',
    owner: 'Rahul Sharma / Infra Team',
    status: 'Completed',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 1,
    phase: 'Phase 1 – Design',
    startDate: '2026-12-16',
    endDate: '2027-01-15',
    owner: 'Elena Rostova / Architecture',
    status: 'In Progress',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 2,
    phase: 'Phase 2 – Build and Unit Testing',
    startDate: '2027-01-16',
    endDate: '2027-03-05',
    owner: 'Lucas Muller / IA & AI Dev',
    status: 'Not Started',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 3,
    phase: 'Phase 3 – Integration Testing',
    startDate: '2027-03-06',
    endDate: '2027-03-25',
    owner: 'Camille Laurent / QA Team',
    status: 'Not Started',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 4,
    phase: 'Phase 4 – User Acceptance Testing (UAT)',
    startDate: '2027-03-26',
    endDate: '2027-04-12',
    owner: 'Alexander Weber / Business UAT',
    status: 'Not Started',
    approvalApplicable: true,
    approved: false,
    notRequired: false
  },
  {
    id: 5,
    phase: 'Phase 5 – Production Implementation',
    startDate: '2027-04-13',
    endDate: '2027-04-22',
    owner: 'Sophie Keller / Release Ops',
    status: 'Not Started',
    approvalApplicable: true,
    approved: false,
    notRequired: false
  },
  {
    id: 6,
    phase: 'Phase 6 – Hypercare',
    startDate: '2027-04-23',
    endDate: '2027-04-28',
    owner: 'Lucas Muller / Hypercare Support',
    status: 'Not Started',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 7,
    phase: 'Phase 7 – Go Live',
    startDate: '2027-04-29',
    endDate: '2027-04-30',
    owner: 'Sophie Keller / Delivery Lead',
    status: 'Not Started',
    approvalApplicable: true,
    approved: false,
    notRequired: false
  }
];

const INITIAL_PROJECT_ARTIFACTS = [
  { id: 1, name: 'Project Proposal', url: 'https://axa365.sharepoint.com/sites/IA-Hub/Documents/Project_Proposal.docx', updatedBy: 'Sophie Keller', updatedDate: '2026-11-10' },
  { id: 2, name: 'Statement of Work (SOW)', url: 'https://axa365.sharepoint.com/sites/IA-Hub/Documents/SOW_Signed_2026.pdf', updatedBy: 'Christian Becker', updatedDate: '2026-11-15' },
  { id: 3, name: 'Project Kickoff', url: 'https://axa365.sharepoint.com/sites/IA-Hub/Documents/Kickoff_Deck_v1.pptx', updatedBy: 'Sophie Keller', updatedDate: '2026-11-18' },
  { id: 4, name: 'Project Design Definition (PDD)', url: 'https://axa365.sharepoint.com/sites/IA-Hub/Documents/PDD_Claims_v2.docx', updatedBy: 'Alexander Weber', updatedDate: '2026-11-20' },
  { id: 5, name: 'Technical Design Definition (TDD)', url: 'https://axa365.sharepoint.com/sites/IA-Hub/Documents/TDD_Architecture_v2.docx', updatedBy: 'Elena Rostova', updatedDate: '2026-11-22' },
  { id: 6, name: 'Architecture Review Board (ARB)', url: '', updatedBy: '', updatedDate: '' },
  { id: 7, name: 'Code Review Checklist', url: '', updatedBy: '', updatedDate: '' },
  { id: 8, name: 'UAT Test Cases', url: 'https://axa365.sharepoint.com/sites/IA-Hub/Documents/UAT_TestCases.xlsx', updatedBy: 'Camille Laurent', updatedDate: '2026-11-24' },
  { id: 9, name: 'PBF Sign-off', url: '', updatedBy: '', updatedDate: '' },
  { id: 10, name: 'Weekly Status Report (WSR)', url: 'https://axa365.sharepoint.com/sites/IA-Hub/Documents/WSR_Tracker.pptx', updatedBy: 'Sophie Keller', updatedDate: '2026-11-28' }
];

// Pre-seeded initial month allocations for the 5-month project (Dec 2026 - Apr 2027)
const INITIAL_MONTHLY_ALLOCATIONS = {
  1: { '2026-12': 12, '2027-01': 12, '2027-02': 12, '2027-03': 12, '2027-04': 12 }, // 60 days
  2: { '2026-12': 24, '2027-01': 24, '2027-02': 24, '2027-03': 24, '2027-04': 24 }, // 120 days
  3: { '2026-12': 18, '2027-01': 18, '2027-02': 18, '2027-03': 18, '2027-04': 18 }, // 90 days
  4: { '2026-12': 16, '2027-01': 16, '2027-02': 16, '2027-03': 16, '2027-04': 16 }, // 80 days
  5: { '2026-12': 24, '2027-01': 24, '2027-02': 24, '2027-03': 24, '2027-04': 24 }, // 120 days
  6: { '2026-12': 20, '2027-01': 20, '2027-02': 20, '2027-03': 20, '2027-04': 20 }, // 100 days
  7: { '2026-12': 12, '2027-01': 12, '2027-02': 12, '2027-03': 12, '2027-04': 12 }, // 60 days
  8: { '2026-12': 12, '2027-01': 12, '2027-02': 12, '2027-03': 12, '2027-04': 12 }  // 60 days
};

// Seeded month-wise timesheet sheets keyed by `${userId}::${YYYY-MM}`
const INITIAL_MONTHLY_TIMESHEETS = {
  'USR-002::2026-12': {
    status: 'Draft',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-NUKI-002',
        billingAction: 'Billable',
        activity: 'Build & Unit Testing',
        dailyHours: { '2026-12-01': 5.5, '2026-12-02': 6.0 },
        notes: 'UiPath dispatcher & performer build'
      },
      {
        id: 'row-2',
        projectOrActivity: 'Meetings',
        billingAction: 'Non-Billable',
        activity: 'Meetings',
        dailyHours: { '2026-12-01': 2.0 },
        notes: 'Sprint planning & standup'
      }
    ]
  },
  'USR-003::2026-12': {
    status: 'Submitted',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-UKI-003',
        billingAction: 'Billable',
        activity: 'Design',
        dailyHours: { '2026-12-01': 7.0, '2026-12-02': 6.5, '2026-12-03': 7.5, '2026-12-04': 7.0 },
        notes: 'Fraud detection feature pipeline'
      },
      {
        id: 'row-2',
        projectOrActivity: 'Training',
        billingAction: 'Non-Billable',
        activity: 'Training',
        dailyHours: { '2026-12-02': 1.0 },
        notes: 'Vertex AI security training'
      }
    ]
  },
  'USR-004::2026-12': {
    status: 'Draft',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-NUKI-004',
        billingAction: 'Billable',
        activity: 'Integration Testing',
        dailyHours: { '2026-12-01': 6.0, '2026-12-02': 7.5, '2026-12-03': 5.5 },
        notes: 'Underwriting bot regression suite'
      },
      {
        id: 'row-2',
        projectOrActivity: 'Casual Leave',
        billingAction: 'Non-Billable',
        activity: 'Casual Leave',
        dailyHours: { '2026-12-04': 7.5 },
        notes: 'Approved leave'
      }
    ]
  }
};

export function ProjectProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('axa_current_user_v2');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [projects, setProjects] = useState(() => {
    try {
      const saved = localStorage.getItem('axa_projects_v4');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map(p => ({
          ...p,
          status: p.status === 'Closed' ? 'Closed' : 'In Flight'
        }));
      }
      return INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [monthlyTimesheets, setMonthlyTimesheets] = useState(() => {
    try {
      const saved = localStorage.getItem('axa_monthly_timesheets_v1');
      return saved ? JSON.parse(saved) : INITIAL_MONTHLY_TIMESHEETS;
    } catch {
      return INITIAL_MONTHLY_TIMESHEETS;
    }
  });

  const [toasts, setToasts] = useState([]);

  // Form State for "Add New Project"
  const [formData, setFormData] = useState({
    generalInfo: {
      tribeGeo: 'Non-UKI',
      entity: 'AXA Health International',
      business: 'CFS',
      status: 'In Flight',
      description: 'Industrial Automation and Cognitive Processing framework to streamline cross-entity underwriting and claims settlements.',
      projectType: 'Staff Aug',
      startDate: '2026-12-01',
      endDate: '2027-04-30',
      toolStackRPA: 'UiPath',
      toolStackAI: 'Azure AI',
      sowStatus: 'Signed',
      sowLink: 'https://axa365.sharepoint.com/:x:/r/sites/IndustrialAutomation-AXAGBS2/sow_signed_2026.pdf',
      fteBenefit: 4.5,
      totalFte: 6.2,
      inflightFte: 2.2
    },
    resourceLoading: {
      tribeLead: 'Marc Dupont',
      projectManager: 'Sophie Keller',
      businessAnalyst: 'Alexander Weber',
      techLead: 'Rahul Sharma',
      iaSolutionArchitect: 'Elena Rostova',
      aiSolutionArchitect: 'David Chen',
      iaDeveloper1: 'Lucas Muller',
      iaDeveloper2: 'Priya Nair',
      aiDataScientist1: 'Ananya Patel',
      aiDataScientist2: 'Matteo Rossi',
      tester1: 'Camille Laurent',
      tester2: 'Daniel Schmidt',
      psAndC: 'AXA Commercial Operations',
      transformationLead: 'Olivier Renard',
      partnerPM: 'Christian Becker',
      business: 'Claims & Underwriting Tech',
      sowSignAuthority: 'VP Global Technology Delivery'
    },
    projectCosting: {
      currency: 'EUR',
      sowValue: 285000,
      talentCost: 0,
      infraCost: 14500,
      licenseCost: 22000,
      bauCost: 8500,
      rateTable: INITIAL_RATE_TABLE,
      costToCnt: 0,
      costToAi: 0,
      costToIa: 0
    },
    monthlyAllocations: INITIAL_MONTHLY_ALLOCATIONS,
    projectSchedule: INITIAL_SCHEDULE_PHASES,
    projectArtifacts: INITIAL_PROJECT_ARTIFACTS,
    projectExtension: {
      hasExtension: false,
      extensionReason: 'Additional scope for multilingual NLP parsing (French & German policies)',
      extensionDays: 45,
      additionalBudget: 42000,
      approvalStatus: 'Pending Review',
      requestedBy: 'Sophie Keller',
      targetEndDate: '2027-07-15',
      extensionRateTable: INITIAL_EXTENSION_RATE_TABLE
    }
  });

  // Automatically calculate Talent Cost and Departmental Costs (CNT, AI, IA)
  useEffect(() => {
    let totalTalent = 0;
    let cntCost = 0;
    let aiCost = 0;
    let iaCost = 0;

    formData.projectCosting.rateTable.forEach((row) => {
      const cost = (Number(row.rateCard) || 0) * (Number(row.durationDays) || 0) * ((Number(row.allocationPct) || 100) / 100);
      totalTalent += cost;

      const dept = getRoleDepartment(row.role);
      if (dept === 'CNT') {
        cntCost += cost;
      } else if (dept === 'AI') {
        aiCost += cost;
      } else {
        iaCost += cost;
      }
    });

    setFormData(prev => ({
      ...prev,
      projectCosting: {
        ...prev.projectCosting,
        talentCost: totalTalent,
        costToCnt: cntCost,
        costToAi: aiCost,
        costToIa: iaCost
      }
    }));
  }, [formData.projectCosting.rateTable]);

  // Persist user, projects, and monthly timesheets
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('axa_current_user_v2', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('axa_current_user_v2');
      }
    } catch (e) {
      console.error('Failed to persist current user:', e);
    }
  }, [currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('axa_projects_v4', JSON.stringify(projects));
    } catch (e) {
      console.error('Failed to save projects to localStorage:', e);
    }
  }, [projects]);

  useEffect(() => {
    try {
      localStorage.setItem('axa_monthly_timesheets_v1', JSON.stringify(monthlyTimesheets));
    } catch (e) {
      console.error('Failed to save monthly timesheets:', e);
    }
  }, [monthlyTimesheets]);

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5500);
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Single DB-backed login authentication
  const authenticateUser = (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    const matched = MOCK_USERS_DB.find(
      (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
    );
    if (!matched) {
      addToast('Invalid corporate email or password.', 'error');
      return { ok: false, error: 'Invalid corporate email or password.' };
    }
    const { password: _pwd, ...safeUser } = matched;
    setCurrentUser(safeUser);
    addToast(`Welcome back, ${safeUser.name} (${safeUser.roleLabel})`, 'success');
    return { ok: true, user: safeUser };
  };

  const logout = () => {
    setCurrentUser(null);
    addToast('Signed out of AXA Portal.', 'info');
  };

  // Helper to return projects assigned to a given employee
  const getAssignedProjectsForUser = (user) => {
    if (!user) return [];
    if (user.role === 'delivery_lead') return projects;
    return projects.filter((p) => {
      const codeAssigned = (user.assignedProjectCodes || []).includes(p.projectCode);
      const nameInMembers = (p.assignedMembers || []).some(
        (m) => m.toLowerCase() === user.name.toLowerCase()
      );
      const rl = p.fullDetails?.resourceLoading;
      const inResourceLoading = rl
        ? Object.values(rl).some(
            (val) => typeof val === 'string' && val.toLowerCase() === user.name.toLowerCase()
          )
        : false;
      const isPmOrLead =
        p.pm?.toLowerCase() === user.name.toLowerCase() ||
        p.techLead?.toLowerCase() === user.name.toLowerCase();
      return codeAssigned || nameInMembers || inResourceLoading || isPmOrLead;
    });
  };

  // Save/update a user's month timesheet sheet
  const saveMonthlyTimesheetSheet = (userId, monthKey, sheetData, notifyMsg) => {
    const key = `${userId}::${monthKey}`;
    setMonthlyTimesheets((prev) => ({
      ...prev,
      [key]: sheetData
    }));
    if (notifyMsg) {
      addToast(notifyMsg, sheetData.status === 'Submitted' ? 'success' : 'info');
    }
  };

  // Update Month-by-Month Allocation cell
  const updateMonthlyAllocation = (roleId, monthKey, days) => {
    setFormData(prev => ({
      ...prev,
      monthlyAllocations: {
        ...prev.monthlyAllocations,
        [roleId]: {
          ...(prev.monthlyAllocations[roleId] || {}),
          [monthKey]: Number(days) || 0
        }
      }
    }));
  };

  // Save new project function with continuous sequence across UKI and Non-UKI
  const saveProject = () => {
    const ukiFlag = isUkiTribe(formData.generalInfo.tribeGeo);

    const maxSeq = projects.reduce((max, p) => {
      const match = p.projectCode?.match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return Math.max(max, num);
    }, 0);
    const nextSeq = Math.max(maxSeq, projects.length) + 1;

    const prefix = ukiFlag ? 'DAAS-IA-UKI' : 'DAAS-IA-NUKI';
    const projectCode = `${prefix}-${String(nextSeq).padStart(3, '0')}`;
    const projectId = `PRJ-AXA-2026-${String(nextSeq).padStart(3, '0')}`;
    const curr = formData.projectCosting.currency;

    const totalCostLocal =
      Number(formData.projectCosting.talentCost) +
      Number(formData.projectCosting.infraCost) +
      Number(formData.projectCosting.licenseCost) +
      Number(formData.projectCosting.bauCost);

    const sowValueLocal = Number(formData.projectCosting.sowValue) || 0;
    const sowValueEur = convertToEur(sowValueLocal, curr);
    const totalCostEur = convertToEur(totalCostLocal, curr);
    const projectStatus = formData.generalInfo.status === 'Closed' ? 'Closed' : 'In Flight';

    const rl = formData.resourceLoading;
    const assignedMembers = Array.from(
      new Set(
        [
          rl.projectManager,
          rl.businessAnalyst,
          rl.techLead,
          rl.iaSolutionArchitect,
          rl.aiSolutionArchitect,
          rl.iaDeveloper1,
          rl.iaDeveloper2,
          rl.aiDataScientist1,
          rl.aiDataScientist2,
          rl.tester1,
          rl.tester2
        ].filter(Boolean)
      )
    );

    const newProject = {
      id: projectId,
      projectCode,
      projectName: formData.generalInfo.description.slice(0, 45) || `Project ${projectCode}`,
      businessUnit: 'DAAS-IA',
      geo: formData.generalInfo.tribeGeo,
      partner: formData.generalInfo.entity || (ukiFlag ? 'Health' : 'AXA Health International'),
      business: formData.generalInfo.business || 'CFS',
      status: projectStatus,
      projectType: formData.generalInfo.projectType,
      sowStatus: formData.generalInfo.sowStatus,
      startDate: formData.generalInfo.startDate,
      endDate: formData.generalInfo.endDate,
      currency: curr,
      sowValue: sowValueLocal,
      sowValueEur: Math.round(sowValueEur),
      totalCost: totalCostLocal,
      totalCostEur: Math.round(totalCostEur),
      totalFte: Number(formData.generalInfo.totalFte) || 5.0,
      fteBenefited: Number(formData.generalInfo.fteBenefit) || 0,
      inflightFte: projectStatus === 'Closed' ? 0 : (Number(formData.generalInfo.totalFte) || 5.0),
      departmentCosts: {
        cnt: Math.round(convertToEur(formData.projectCosting.costToCnt, curr)),
        ai: Math.round(convertToEur(formData.projectCosting.costToAi, curr)),
        ia: Math.round(convertToEur(formData.projectCosting.costToIa, curr))
      },
      targetFulfillmentPct: 94.0,
      utilizationPct: 88.5,
      pm: rl.projectManager || 'Unassigned',
      techLead: rl.techLead || 'Unassigned',
      assignedMembers,
      updatedAt: new Date().toISOString().slice(0, 10),
      fullDetails: { ...formData }
    };

    setProjects(prev => [newProject, ...prev]);

    addToast(`Project created with code ${projectCode}! Assigned ID: ${projectId}. Stakeholders & Finance notified.`, 'success');
    return newProject;
  };

  const updateGeneralInfo = (field, value) => {
    setFormData(prev => {
      if (field === 'tribeGeo') {
        const validEntities = getEntitiesForTribe(value);
        const currentEntity = prev.generalInfo.entity;
        const nextEntity = validEntities.includes(currentEntity) ? currentEntity : validEntities[0];
        return {
          ...prev,
          generalInfo: {
            ...prev.generalInfo,
            tribeGeo: value,
            entity: nextEntity
          }
        };
      }
      if (field === 'description') {
        return {
          ...prev,
          generalInfo: { ...prev.generalInfo, description: value.slice(0, 200) }
        };
      }
      return {
        ...prev,
        generalInfo: { ...prev.generalInfo, [field]: value }
      };
    });
  };

  const updateResourceLoading = (field, value) => {
    setFormData(prev => ({
      ...prev,
      resourceLoading: { ...prev.resourceLoading, [field]: value }
    }));
  };

  const updateProjectCosting = (field, value) => {
    setFormData(prev => ({
      ...prev,
      projectCosting: { ...prev.projectCosting, [field]: value }
    }));
  };

  const updateRateTableRow = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      projectCosting: {
        ...prev.projectCosting,
        rateTable: prev.projectCosting.rateTable.map(row =>
          row.id === id ? { ...row, [field]: value } : row
        )
      }
    }));
  };

  const addRateTableRow = () => {
    const newId = Date.now();
    setFormData(prev => ({
      ...prev,
      projectCosting: {
        ...prev.projectCosting,
        rateTable: [
          ...prev.projectCosting.rateTable,
          { id: newId, role: 'New Role', rateCard: 400, durationDays: 30, allocationPct: 100 }
        ]
      }
    }));
  };

  const removeRateTableRow = (id) => {
    setFormData(prev => ({
      ...prev,
      projectCosting: {
        ...prev.projectCosting,
        rateTable: prev.projectCosting.rateTable.filter(row => row.id !== id)
      }
    }));
  };

  const updateSchedulePhase = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      projectSchedule: prev.projectSchedule.map(phase => {
        if (phase.id !== id) return phase;
        if (field === 'notRequired') {
          return {
            ...phase,
            notRequired: Boolean(value),
            status: value ? 'Not Required' : 'Not Started',
            approved: value ? false : phase.approved
          };
        }
        return { ...phase, [field]: value };
      })
    }));
  };

  const updateArtifactItem = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      projectArtifacts: prev.projectArtifacts.map(item =>
        item.id === id
          ? {
              ...item,
              [field]: value,
              updatedBy: currentUser?.name || 'Delivery Lead',
              updatedDate: new Date().toISOString().slice(0, 10)
            }
          : item
      )
    }));
  };

  const updateExtensionRateRow = (id, field, value) => {
    setFormData(prev => ({
      ...prev,
      projectExtension: {
        ...prev.projectExtension,
        extensionRateTable: (prev.projectExtension.extensionRateTable || []).map(row =>
          row.id === id ? { ...row, [field]: value } : row
        )
      }
    }));
  };

  const addExtensionRateRow = () => {
    const newId = Date.now();
    setFormData(prev => ({
      ...prev,
      projectExtension: {
        ...prev.projectExtension,
        extensionRateTable: [
          ...(prev.projectExtension.extensionRateTable || []),
          { id: newId, role: 'IA Developer', rateCard: 400, extensionDays: 15, allocationPct: 100 }
        ]
      }
    }));
  };

  const removeExtensionRateRow = (id) => {
    setFormData(prev => ({
      ...prev,
      projectExtension: {
        ...prev.projectExtension,
        extensionRateTable: (prev.projectExtension.extensionRateTable || []).filter(row => row.id !== id)
      }
    }));
  };

  const deleteProject = (id) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    addToast(`Project ${id} has been removed.`, 'info');
  };

  return (
    <ProjectContext.Provider
      value={{
        currentUser,
        authenticateUser,
        logout,
        projects,
        monthlyTimesheets,
        getAssignedProjectsForUser,
        saveMonthlyTimesheetSheet,
        formData,
        toasts,
        addToast,
        removeToast,
        saveProject,
        deleteProject,
        updateGeneralInfo,
        updateResourceLoading,
        updateProjectCosting,
        updateRateTableRow,
        addRateTableRow,
        removeRateTableRow,
        updateMonthlyAllocation,
        updateSchedulePhase,
        updateArtifactItem,
        updateExtensionRateRow,
        addExtensionRateRow,
        removeExtensionRateRow,
        setFormData
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

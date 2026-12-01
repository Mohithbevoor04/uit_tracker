import React, { createContext, useContext, useState, useEffect } from 'react';

const ProjectContext = createContext(null);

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

const INITIAL_SCHEDULE_PHASES = [
  {
    id: 0,
    phase: 'Phase 0 – Infrastructure Setup and Project Kickoff',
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
    endDate: '2027-01-10',
    owner: 'Elena Rostova / Architecture',
    status: 'Completed',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 2,
    phase: 'Phase 2 – Design Approval',
    startDate: '2027-01-11',
    endDate: '2027-01-20',
    owner: 'ARB / Delivery Lead',
    status: 'In Progress',
    approvalApplicable: true,
    approved: false,
    notRequired: false
  },
  {
    id: 3,
    phase: 'Phase 3 – Build and Unit Testing',
    startDate: '2027-01-21',
    endDate: '2027-03-05',
    owner: 'Lucas Muller / IA & AI Dev',
    status: 'Not Started',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 4,
    phase: 'Phase 4 – Integration Testing',
    startDate: '2027-03-06',
    endDate: '2027-03-25',
    owner: 'Camille Laurent / QA Team',
    status: 'Not Started',
    approvalApplicable: false,
    approved: false,
    notRequired: false
  },
  {
    id: 5,
    phase: 'Phase 5 – User Acceptance Testing (UAT)',
    startDate: '2027-03-26',
    endDate: '2027-04-15',
    owner: 'Alexander Weber / Business UAT',
    status: 'Not Started',
    approvalApplicable: true,
    approved: false,
    notRequired: false
  },
  {
    id: 6,
    phase: 'Phase 6 – Production Implementation',
    startDate: '2027-04-16',
    endDate: '2027-04-25',
    owner: 'Sophie Keller / Release Ops',
    status: 'Not Started',
    approvalApplicable: true,
    approved: false,
    notRequired: false
  },
  {
    id: 7,
    phase: 'Phase 7 – Go Live',
    startDate: '2027-04-26',
    endDate: '2027-04-30',
    owner: 'Sophie Keller / Hypercare',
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

const INITIAL_TIMESHEETS = [
  {
    id: 'TS-1001',
    employeeName: 'Lucas Muller',
    role: 'IA Developer',
    projectCode: 'DAAS-IA-NUKI-002',
    projectName: 'Cognitive Document Processing GBS',
    workDate: '2026-11-30',
    hours: 8,
    category: 'Build & Unit Testing',
    description: 'Implemented UiPath document extraction workflow and exception handling.',
    status: 'Submitted'
  },
  {
    id: 'TS-1002',
    employeeName: 'Lucas Muller',
    role: 'IA Developer',
    projectCode: 'DAAS-IA-UKI-003',
    projectName: 'Fraud Detection AI Pipeline',
    workDate: '2026-12-01',
    hours: 6.5,
    category: 'Integration Testing',
    description: 'Integrated REST connector with Azure Document Intelligence test endpoint.',
    status: 'Draft'
  }
];

export function ProjectProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('axa_current_user_v1');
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

  const [timesheets, setTimesheets] = useState(() => {
    try {
      const saved = localStorage.getItem('axa_timesheets_v1');
      return saved ? JSON.parse(saved) : INITIAL_TIMESHEETS;
    } catch {
      return INITIAL_TIMESHEETS;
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

  // Persist user, projects, and timesheets
  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('axa_current_user_v1', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('axa_current_user_v1');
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
      localStorage.setItem('axa_timesheets_v1', JSON.stringify(timesheets));
    } catch (e) {
      console.error('Failed to save timesheets to localStorage:', e);
    }
  }, [timesheets]);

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

  const loginAs = ({ role, name, email, department }) => {
    const user = {
      role, // 'delivery_lead' | 'employee'
      name: name || (role === 'delivery_lead' ? 'Sophie Keller' : 'Lucas Muller'),
      email: email || (role === 'delivery_lead' ? 'sophie.keller@axa.com' : 'lucas.muller@axa.com'),
      department: department || (role === 'delivery_lead' ? 'Delivery Management' : 'Industrial Automation')
    };
    setCurrentUser(user);
    addToast(
      `Signed in as ${user.name} (${role === 'delivery_lead' ? 'Delivery Lead' : 'Company Member'})`,
      'success'
    );
  };

  const logout = () => {
    setCurrentUser(null);
    addToast('Signed out of AXA Portal.', 'info');
  };

  // Timesheet CRUD actions
  const addTimesheetEntry = (entry) => {
    const newEntry = {
      ...entry,
      id: `TS-${Date.now().toString().slice(-5)}`,
      employeeName: entry.employeeName || currentUser?.name || 'Employee',
      status: entry.status || 'Draft'
    };
    setTimesheets(prev => [newEntry, ...prev]);
    addToast(
      newEntry.status === 'Submitted'
        ? `Timesheet entry (${newEntry.hours}h) submitted for ${newEntry.projectCode}.`
        : `Timesheet draft saved for ${newEntry.projectCode}.`,
      'success'
    );
  };

  const submitTimesheetEntry = (id) => {
    setTimesheets(prev => prev.map(item => (item.id === id ? { ...item, status: 'Submitted' } : item)));
    addToast(`Timesheet entry ${id} submitted for Delivery Lead review.`, 'success');
  };

  const submitAllDraftTimesheets = () => {
    setTimesheets(prev =>
      prev.map(item => (item.status === 'Draft' ? { ...item, status: 'Submitted' } : item))
    );
    addToast('All draft timesheet entries submitted successfully!', 'success');
  };

  const deleteTimesheetEntry = (id) => {
    setTimesheets(prev => prev.filter(item => item.id !== id));
    addToast(`Timesheet entry ${id} deleted.`, 'info');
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

    // Continuous numbering across both UKI and Non-UKI so numbers never repeat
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

    const newProject = {
      id: projectId,
      projectCode,
      projectName: formData.generalInfo.description.slice(0, 45) || `Project ${projectCode}`,
      businessUnit: 'DAAS-IA',
      geo: formData.generalInfo.tribeGeo,
      partner: formData.generalInfo.entity || (ukiFlag ? 'Health' : 'AXA Health International'),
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
      pm: formData.resourceLoading.projectManager || 'Unassigned',
      techLead: formData.resourceLoading.techLead || 'Unassigned',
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

  // Schedule Phase Updater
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

  // Project Artifact URL Updater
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

  // Extension Rate Card Updaters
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
        loginAs,
        logout,
        projects,
        timesheets,
        addTimesheetEntry,
        submitTimesheetEntry,
        submitAllDraftTimesheets,
        deleteTimesheetEntry,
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

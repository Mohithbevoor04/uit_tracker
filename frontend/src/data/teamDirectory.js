// Shared real team directory & initial seed data for both PostgreSQL and frontend fallback

const RAW_TEAM_MEMBERS = [
  { name: 'Amit Bhanudas Sonar', employeeId: '24089', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002', 'DAAS-IA-UKI-003'] },
  { name: 'Chandan Kalhatti', employeeId: '24714', roleLabel: 'Operation Support', projects: ['DAAS-IA-NUKI-002', 'DAAS-IA-NUKI-004'] },
  { name: 'Chandan Kumar', employeeId: '23326', roleLabel: 'SA', projects: ['DAAS-IA-UKI-003', 'DAAS-IA-NUKI-002'] },
  { name: 'Chindam Ravi', employeeId: '24093', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'Dattatraya Mane', employeeId: '24764', roleLabel: 'Developer', projects: ['DAAS-IA-UKI-003'] },
  { name: 'Deepak Kumar Sahoo', employeeId: '19817', roleLabel: 'Operation Support', projects: ['DAAS-IA-NUKI-004', 'DAAS-IA-NUKI-001'] },
  { name: 'Devaraj G B', employeeId: '24079', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'Kailash Garud', employeeId: '6284', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002', 'DAAS-IA-NUKI-001'] },
  { name: 'Kavya SELVAM', employeeId: '24648', roleLabel: 'Developer', projects: ['DAAS-IA-UKI-003'] },
  { name: 'Kokeela Kumari', employeeId: '24891', roleLabel: 'SA', projects: ['DAAS-IA-NUKI-002', 'DAAS-IA-NUKI-004'] },
  { name: 'Kunal Arvind Mhetraskar', employeeId: '23394', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'Mahalakshmi S', employeeId: '24676', roleLabel: 'SA', projects: ['DAAS-IA-UKI-003', 'DAAS-IA-NUKI-005'] },
  { name: 'Mohith Bevoor', employeeId: 'X5164', roleLabel: 'Intern', projects: ['DAAS-IA-NUKI-002', 'DAAS-IA-UKI-003'] },
  { name: 'Nallapaneni Rajani', employeeId: '24008', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'Pallavi Vilas Shirodkar', employeeId: '24417', roleLabel: 'Operation Support', projects: ['DAAS-IA-UKI-003'] },
  { name: 'Pruthvi HK', employeeId: '17930', roleLabel: 'Operation Support', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'Rahul Singh Chouhan', employeeId: '22488', roleLabel: 'Operation Support', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'Rakesh Kumar', employeeId: '24732', roleLabel: 'Developer', projects: ['DAAS-IA-UKI-003'] },
  { name: 'Rugwed Sachin Soman', employeeId: '23769', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'S V S Sai Yogesh', employeeId: '23633', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'Sagar Vilas Shinde', employeeId: '24619', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'Sakina Ali', employeeId: '22992', roleLabel: 'Developer', projects: ['DAAS-IA-UKI-003'] },
  { name: 'Sandeep Kumar', employeeId: '24458', roleLabel: 'Operation Support', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'Sanjay N C', employeeId: '24043', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'Shaikh Shamshoddin Nijamoddin', employeeId: '17077', roleLabel: 'Developer', projects: ['DAAS-IA-UKI-003', 'DAAS-IA-NUKI-005'] },
  { name: 'Sijo Mathews', employeeId: '24691', roleLabel: 'SA', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'Snehal Hande', employeeId: '24430', roleLabel: 'PM', projects: ['DAAS-IA-NUKI-002', 'DAAS-IA-UKI-003', 'DAAS-IA-NUKI-004'] },
  { name: 'Sushma S Patil', employeeId: 'X5165', roleLabel: 'Intern', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'Tejasvi S', employeeId: '17929', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'Udit Narayan', employeeId: '24285', roleLabel: 'Developer', projects: ['DAAS-IA-UKI-003'] },
  { name: 'Vikas kamble', employeeId: '20894', roleLabel: 'Operation Support', projects: ['DAAS-IA-NUKI-002'] },
  { name: 'Vishakha Raju Kolhe', employeeId: '24592', roleLabel: 'Developer', projects: ['DAAS-IA-NUKI-004'] },
  { name: 'YUVRAJ KEDARI', employeeId: '12617', roleLabel: 'Developer', projects: ['DAAS-IA-UKI-003'] }
];

function mapRoleToDepartment(roleLabel) {
  switch (roleLabel) {
    case 'Developer':
      return 'Industrial Automation (Dev)';
    case 'SA':
      return 'Solution Architecture (SA)';
    case 'Operation Support':
      return 'Operations & Support';
    case 'PM':
      return 'Project Management (CNT)';
    case 'Intern':
      return 'Interns (IA & AI)';
    default:
      return 'Industrial Automation';
  }
}

function buildEmail(name) {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, '.');
  return `${slug}@axa.com`;
}

export const TEAM_USERS = [
  {
    id: 'USR-ADMIN',
    employeeId: 'ADMIN-01',
    name: 'Delivery Lead (Admin)',
    email: 'admin@axa.com',
    password: 'password123',
    role: 'delivery_lead',
    roleLabel: 'Delivery Lead (Admin)',
    department: 'Delivery Management',
    assignedProjectCodes: ['ALL']
  },
  ...RAW_TEAM_MEMBERS.map((m) => ({
    id: `EMP-${m.employeeId}`,
    employeeId: m.employeeId,
    name: m.name,
    email: buildEmail(m.name),
    password: 'password123',
    role: 'employee',
    roleLabel: m.roleLabel,
    department: mapRoleToDepartment(m.roleLabel),
    assignedProjectCodes: m.projects
  }))
];

function membersForProject(code) {
  return TEAM_USERS.filter(
    (u) => u.role === 'employee' && u.assignedProjectCodes.includes(code)
  ).map((u) => u.name);
}

export const INITIAL_PROJECTS_DATA = [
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
    pm: 'Snehal Hande',
    techLead: 'Kokeela Kumari',
    assignedMembers: membersForProject('DAAS-IA-NUKI-001'),
    totalFte: 4.5,
    fteBenefited: 4.5,
    inflightFte: 0,
    departmentCosts: { cnt: 73500, ai: 56000, ia: 88900 },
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
    pm: 'Snehal Hande',
    techLead: 'Chandan Kumar',
    assignedMembers: membersForProject('DAAS-IA-NUKI-002'),
    totalFte: 6.0,
    fteBenefited: 2.0,
    inflightFte: 4.0,
    departmentCosts: { cnt: 94000, ai: 112500, ia: 104000 },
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
    pm: 'Snehal Hande',
    techLead: 'Mahalakshmi S',
    assignedMembers: membersForProject('DAAS-IA-UKI-003'),
    totalFte: 5.5,
    fteBenefited: 1.5,
    inflightFte: 4.0,
    departmentCosts: { cnt: 128700, ai: 245700, ia: 81900 },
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
    pm: 'Snehal Hande',
    techLead: 'Sijo Mathews',
    assignedMembers: membersForProject('DAAS-IA-NUKI-004'),
    totalFte: 3.5,
    fteBenefited: 0.5,
    inflightFte: 3.0,
    departmentCosts: { cnt: 58000, ai: 32000, ia: 82000 },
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
    pm: 'Snehal Hande',
    techLead: 'Mahalakshmi S',
    assignedMembers: membersForProject('DAAS-IA-NUKI-005'),
    totalFte: 5.0,
    fteBenefited: 5.0,
    inflightFte: 0,
    departmentCosts: { cnt: 119600, ai: 179400, ia: 105800 },
    targetFulfillmentPct: 98.2,
    utilizationPct: 93.5,
    updatedAt: '2026-11-10'
  }
];

export const INITIAL_MONTHLY_TIMESHEETS_DATA = {
  'EMP-24089::2026-12': {
    status: 'Submitted',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-NUKI-002',
        billingAction: 'Billable',
        activity: 'Build & Unit Testing',
        dailyHours: { '2026-12-01': 6.5, '2026-12-02': 7.5, '2026-12-03': 7.0, '2026-12-04': 6.0 },
        notes: 'Core RPA workflow build'
      },
      {
        id: 'row-2',
        projectOrActivity: 'Meetings',
        billingAction: 'Non-Billable',
        activity: 'Meetings',
        dailyHours: { '2026-12-01': 1.0, '2026-12-04': 1.5 },
        notes: 'Daily standup & architecture sync'
      }
    ]
  },
  'EMP-23326::2026-12': {
    status: 'Submitted',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-UKI-003',
        billingAction: 'Billable',
        activity: 'Design',
        dailyHours: { '2026-12-01': 7.0, '2026-12-02': 6.5, '2026-12-03': 7.5 },
        notes: 'Solution blueprint & TDD review'
      }
    ]
  },
  'EMP-X5164::2026-12': {
    status: 'Draft',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-NUKI-002',
        billingAction: 'Billable',
        activity: 'Build & Unit Testing',
        dailyHours: { '2026-12-01': 5.5, '2026-12-02': 6.0, '2026-12-03': 6.5 },
        notes: 'Automation script testing & documentation'
      },
      {
        id: 'row-2',
        projectOrActivity: 'Training',
        billingAction: 'Non-Billable',
        activity: 'Training',
        dailyHours: { '2026-12-01': 2.0 },
        notes: 'UiPath & React onboarding'
      }
    ]
  },
  'EMP-24430::2026-12': {
    status: 'Submitted',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-NUKI-002',
        billingAction: 'Billable',
        activity: 'Project Kickoff & Infrastructure Setup',
        dailyHours: { '2026-12-01': 4.0, '2026-12-02': 4.0 },
        notes: 'Milestone & WSR tracking'
      },
      {
        id: 'row-2',
        projectOrActivity: 'DAAS-IA-UKI-003',
        billingAction: 'Billable',
        activity: 'Project Kickoff & Infrastructure Setup',
        dailyHours: { '2026-12-01': 3.5, '2026-12-02': 3.5, '2026-12-03': 7.5 },
        notes: 'SteerCo deck & resource planning'
      }
    ]
  },
  'EMP-24714::2026-12': {
    status: 'Draft',
    rows: [
      {
        id: 'row-1',
        projectOrActivity: 'DAAS-IA-NUKI-004',
        billingAction: 'Billable',
        activity: 'Hypercare',
        dailyHours: { '2026-12-01': 7.5, '2026-12-02': 7.0, '2026-12-03': 7.5 },
        notes: 'Bot queue monitoring & incident support'
      }
    ]
  }
};

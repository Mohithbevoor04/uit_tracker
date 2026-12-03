import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Users,
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Calendar,
  ArrowLeft,
  Layers,
  Clock,
  Briefcase,
  Search
} from 'lucide-react';
import {
  useProject,
  MOCK_USERS_DB,
  getRoleDepartment,
  getMonthsBetweenDates,
  formatMonthLabel
} from '../context/ProjectContext';

const MAX_DAILY_HOURS = 7.5;

function getMonthWeekdaysAndDays(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const count = new Date(y, m, 0).getDate();
  const days = [];
  let weekdays = 0;
  for (let d = 1; d <= count; d++) {
    const dt = new Date(y, m - 1, d);
    const iso = `${monthKey}-${String(d).padStart(2, '0')}`;
    const isWeekend = dt.getDay() === 0 || dt.getDay() === 6;
    if (!isWeekend) weekdays += 1;
    days.push({
      iso,
      dayNum: d,
      weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }),
      isWeekend
    });
  }
  return { days, weekdays };
}

function shiftMonth(monthKey, delta) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1 + delta, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthTitle(monthKey) {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, m - 1, 1);
  return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export default function ResourceUtilizationPage() {
  const { projects, users, monthlyTimesheets, formData, getAssignedProjectsForUser } = useProject();
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [deptFilter, setDeptFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const employees = useMemo(
    () => (users && users.length > 0 ? users : MOCK_USERS_DB).filter((u) => u.role === 'employee'),
    [users]
  );

  const { days: monthDays, weekdays } = useMemo(
    () => getMonthWeekdaysAndDays(selectedMonth),
    [selectedMonth]
  );

  const capacityPerEmployee = weekdays * MAX_DAILY_HOURS;

  // Build rich live statistics per employee from their monthly timesheet & project assignments
  const employeeStats = useMemo(() => {
    return employees.map((emp) => {
      const sheetKey = `${emp.id}::${selectedMonth}`;
      const sheet = monthlyTimesheets[sheetKey];
      const rows = sheet?.rows || [];
      const status = sheet?.status || (rows.length > 0 ? 'Draft' : 'Not Started');
      const assigned = getAssignedProjectsForUser(emp);

      let billableHours = 0;
      let nonBillableHours = 0;
      const projectHoursMap = {};
      const dailyTotals = {};

      monthDays.forEach((d) => {
        dailyTotals[d.iso] = 0;
      });

      rows.forEach((r) => {
        const label = r.projectOrActivity || 'Other';
        let rowSum = 0;
        monthDays.forEach((d) => {
          const h = Number(r.dailyHours?.[d.iso]) || 0;
          dailyTotals[d.iso] = (dailyTotals[d.iso] || 0) + h;
          rowSum += h;
        });
        if (r.billingAction === 'Billable') {
          billableHours += rowSum;
        } else {
          nonBillableHours += rowSum;
        }
        if (rowSum > 0) {
          projectHoursMap[label] = (projectHoursMap[label] || 0) + rowSum;
        }
      });

      const totalHours = billableHours + nonBillableHours;
      const utilizationPct = capacityPerEmployee > 0 ? Math.round((totalHours / capacityPerEmployee) * 100) : 0;
      const billableUtilPct = capacityPerEmployee > 0 ? Math.round((billableHours / capacityPerEmployee) * 100) : 0;
      const overLimitDays = monthDays.filter((d) => (dailyTotals[d.iso] || 0) > MAX_DAILY_HOURS);
      const activeDays = monthDays.filter((d) => (dailyTotals[d.iso] || 0) > 0).length;

      return {
        ...emp,
        assignedProjects: assigned,
        sheetStatus: status,
        billableHours,
        nonBillableHours,
        totalHours,
        utilizationPct,
        billableUtilPct,
        overLimitDays,
        activeDays,
        dailyTotals,
        projectHoursMap
      };
    });
  }, [employees, selectedMonth, monthlyTimesheets, monthDays, capacityPerEmployee, getAssignedProjectsForUser]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employeeStats.filter((e) => {
      if (deptFilter !== 'All' && e.roleLabel !== deptFilter && e.department !== deptFilter) {
        return false;
      }
      if (q) {
        const matchesName = e.name.toLowerCase().includes(q);
        const matchesId = (e.employeeId || '').toLowerCase().includes(q);
        const matchesRole = (e.roleLabel || '').toLowerCase().includes(q);
        if (!matchesName && !matchesId && !matchesRole) return false;
      }
      return true;
    });
  }, [employeeStats, deptFilter, searchQuery]);

  const roleFilters = ['All', ...Array.from(new Set(employees.map((e) => e.roleLabel)))];

  // Overall Team KPIs
  const totalTeamCapacity = filteredEmployees.length * capacityPerEmployee;
  const totalLoggedTeamHours = filteredEmployees.reduce((s, e) => s + e.totalHours, 0);
  const totalBillableTeamHours = filteredEmployees.reduce((s, e) => s + e.billableHours, 0);
  const totalNonBillableTeamHours = filteredEmployees.reduce((s, e) => s + e.nonBillableHours, 0);
  const teamUtilPct = totalTeamCapacity > 0 ? Math.round((totalLoggedTeamHours / totalTeamCapacity) * 100) : 0;
  const submittedCount = filteredEmployees.filter((e) => e.sheetStatus === 'Submitted').length;
  const totalAlerts = filteredEmployees.reduce((s, e) => s + e.overLimitDays.length, 0);

  // Forward Forecast (Multi-Month Demand from Rate Table & Monthly Allocations)
  const forecastMonths = useMemo(() => {
    const months = getMonthsBetweenDates(formData.generalInfo.startDate, formData.generalInfo.endDate);
    const rateTable = formData.projectCosting.rateTable || [];
    const allocs = formData.monthlyAllocations || {};

    return months.map((m) => {
      let iaDays = 0;
      let cntDays = 0;
      let aiDays = 0;

      rateTable.forEach((row) => {
        const days = Number(allocs[row.id]?.[m]) || 0;
        const dept = getRoleDepartment(row.role);
        if (dept === 'CNT') cntDays += days;
        else if (dept === 'AI') aiDays += days;
        else iaDays += days;
      });

      const totalDays = iaDays + cntDays + aiDays;
      return {
        monthKey: m,
        label: formatMonthLabel(m),
        iaDays,
        cntDays,
        aiDays,
        totalDays,
        totalHours: totalDays * MAX_DAILY_HOURS
      };
    });
  }, [formData]);

  const maxForecastDays = Math.max(160, ...forecastMonths.map((f) => f.totalDays + 20));

  // Project Hours Distribution across all employees
  const projectDemandBreakdown = useMemo(() => {
    const map = {};
    filteredEmployees.forEach((emp) => {
      Object.entries(emp.projectHoursMap).forEach(([key, hrs]) => {
        map[key] = (map[key] || 0) + hrs;
      });
    });
    return Object.entries(map)
      .map(([code, hours]) => {
        const proj = projects.find((p) => p.projectCode === code);
        return {
          code,
          name: proj ? proj.projectName : 'Non-Billable Activity',
          isProject: Boolean(proj),
          hours
        };
      })
      .sort((a, b) => b.hours - a.hours);
  }, [filteredEmployees, projects]);

  // Donut Ring for Team Utilization
  const donutR = 42;
  const donutC = 2 * Math.PI * donutR;
  const billPctOfCap = totalTeamCapacity > 0 ? Math.min(100, (totalBillableTeamHours / totalTeamCapacity) * 100) : 0;
  const nonBillPctOfCap = totalTeamCapacity > 0 ? Math.min(100 - billPctOfCap, (totalNonBillableTeamHours / totalTeamCapacity) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#6b3074] via-[#823887] to-[#00008f] rounded-xl shadow-lg p-6 text-white">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-purple-200 text-xs font-semibold uppercase tracking-wider mb-1">
              <Link to="/" className="hover:text-white inline-flex items-center">
                <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                Launch Page
              </Link>
              <span>•</span>
              <span>Delivery Lead Governance</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center space-x-2.5">
              <Users className="w-7 h-7 text-purple-200" />
              <span>Resource Utilization &amp; Forecast</span>
            </h1>
            <p className="mt-1 text-purple-100 text-sm">
              Pictorial employee workload analytics, timesheet compliance (7.5h/day max), and multi-month forward capacity forecast.
            </p>
          </div>

          {/* Month & Department Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-1 bg-white/15 border border-white/25 rounded-lg px-2.5 py-1.5 text-xs">
              <button
                type="button"
                onClick={() => setSelectedMonth(shiftMonth(selectedMonth, -1))}
                className="p-1 hover:bg-white/20 rounded"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <Calendar className="w-3.5 h-3.5 text-purple-200 ml-1" />
              <span className="font-bold px-1.5">{formatMonthTitle(selectedMonth)}</span>
              <button
                type="button"
                onClick={() => setSelectedMonth(shiftMonth(selectedMonth, 1))}
                className="p-1 hover:bg-white/20 rounded"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Name or Emp ID..."
                className="bg-white text-slate-800 text-xs font-medium pl-8 pr-3 py-2 rounded-lg shadow focus:outline-none w-48"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-white text-slate-800 text-xs font-bold px-3 py-2 rounded-lg shadow focus:outline-none"
            >
              {roleFilters.map((r) => (
                <option key={r} value={r}>
                  {r === 'All' ? 'All Roles (33)' : r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Top 4 Portfolio Resource KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Tracked Employees</span>
            <Users className="w-4 h-4 text-[#00008f]" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {filteredEmployees.length} <span className="text-xs font-semibold text-slate-500">Members</span>
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {capacityPerEmployee.toFixed(1)}h cap/member ({weekdays} weekdays × 7.5h)
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Logged Team Hours</span>
            <Clock className="w-4 h-4 text-[#6b3074]" />
          </div>
          <p className="text-2xl font-black text-[#00008f] mt-1">
            {totalLoggedTeamHours.toFixed(1)}{' '}
            <span className="text-xs font-semibold text-slate-500">/ {totalTeamCapacity.toFixed(0)}h</span>
          </p>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {totalBillableTeamHours.toFixed(1)}h Billable • {totalNonBillableTeamHours.toFixed(1)}h Non-Billable
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Avg Team Utilization</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">{teamUtilPct}%</p>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, teamUtilPct)}%` }}
            />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Timesheet &amp; 7.5h Status</span>
            {totalAlerts > 0 ? (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {submittedCount}/{filteredEmployees.length}{' '}
            <span className="text-xs font-semibold text-slate-500">Submitted</span>
          </p>
          <span className={`text-[11px] font-bold mt-1 block ${totalAlerts > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
            {totalAlerts > 0 ? `${totalAlerts} day(s) exceed 7.5h limit` : 'All daily entries within 7.5h limit'}
          </span>
        </div>
      </div>

      {/* Row 2: Employee Utilization Pictorial Bars + Team Capacity Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Employee Utilization Stacked Horizontal Bar Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center">
                <BarChart3 className="w-4 h-4 mr-2 text-[#00008f]" />
                <span>Employee Utilization Comparison ({formatMonthTitle(selectedMonth)})</span>
              </h3>
              <p className="text-xs text-slate-500">
                Billable vs Non-Billable logged hours compared against {capacityPerEmployee.toFixed(1)}h monthly capacity
              </p>
            </div>
            <div className="flex items-center space-x-3 text-[11px] font-semibold">
              <span className="inline-flex items-center">
                <span className="w-3 h-3 rounded bg-[#00008f] mr-1" />
                Billable
              </span>
              <span className="inline-flex items-center">
                <span className="w-3 h-3 rounded bg-[#9333ea] mr-1" />
                Non-Billable
              </span>
              <span className="inline-flex items-center">
                <span className="w-3 h-3 rounded bg-slate-200 mr-1" />
                Bench / Free
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-4 max-h-[420px] overflow-y-auto pr-2">
            {filteredEmployees.map((emp) => {
              const billW = capacityPerEmployee > 0 ? Math.min(100, (emp.billableHours / capacityPerEmployee) * 100) : 0;
              const nonBillW =
                capacityPerEmployee > 0 ? Math.min(100 - billW, (emp.nonBillableHours / capacityPerEmployee) * 100) : 0;

              return (
                <div key={emp.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-slate-800">{emp.name}</span>
                      {emp.employeeId && (
                        <span className="font-mono text-[10px] text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200">
                          #{emp.employeeId}
                        </span>
                      )}
                      <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
                        {emp.roleLabel}
                      </span>
                      {emp.overLimitDays.length > 0 && (
                        <span className="text-[10px] font-bold bg-rose-50 text-rose-700 px-2 py-0.5 rounded border border-rose-200 inline-flex items-center">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Over 7.5h
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-xs">
                      <strong className="text-[#00008f]">{emp.totalHours.toFixed(1)}h</strong>{' '}
                      <span className="text-slate-400">/ {capacityPerEmployee.toFixed(0)}h</span>{' '}
                      <span className="ml-1 font-bold text-emerald-700">({emp.utilizationPct}%)</span>
                    </div>
                  </div>

                  <div className="w-full h-5 bg-slate-100 rounded-lg overflow-hidden flex border border-slate-200">
                    {billW > 0 && (
                      <div
                        className="h-full bg-[#00008f] flex items-center justify-center text-[10px] text-white font-bold transition-all duration-500"
                        style={{ width: `${billW}%` }}
                        title={`Billable: ${emp.billableHours.toFixed(1)}h`}
                      >
                        {billW >= 10 ? `${emp.billableHours.toFixed(0)}h` : ''}
                      </div>
                    )}
                    {nonBillW > 0 && (
                      <div
                        className="h-full bg-[#9333ea] flex items-center justify-center text-[10px] text-white font-bold transition-all duration-500"
                        style={{ width: `${nonBillW}%` }}
                        title={`Non-Billable: ${emp.nonBillableHours.toFixed(1)}h`}
                      >
                        {nonBillW >= 8 ? `${emp.nonBillableHours.toFixed(0)}h` : ''}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Team Capacity & Hours Donut Chart */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <Layers className="w-4 h-4 mr-2 text-[#6b3074]" />
              <span>Team Capacity Breakdown</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Logged vs remaining bench capacity</p>
          </div>

          <div className="flex items-center justify-center my-5">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 110 110" className="w-full h-full -rotate-90">
                <circle cx="55" cy="55" r={donutR} fill="none" stroke="#e2e8f0" strokeWidth="15" />
                <circle
                  cx="55"
                  cy="55"
                  r={donutR}
                  fill="none"
                  stroke="#9333ea"
                  strokeWidth="15"
                  strokeDasharray={`${((billPctOfCap + nonBillPctOfCap) / 100) * donutC} ${donutC}`}
                />
                <circle
                  cx="55"
                  cy="55"
                  r={donutR}
                  fill="none"
                  stroke="#00008f"
                  strokeWidth="15"
                  strokeDasharray={`${(billPctOfCap / 100) * donutC} ${donutC}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-black text-slate-900">{teamUtilPct}%</span>
                <span className="text-[10px] font-bold text-slate-500 uppercase">Utilized</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs pt-3 border-t border-slate-100">
            <div className="flex justify-between">
              <span className="flex items-center font-semibold text-slate-700">
                <span className="w-2.5 h-2.5 rounded bg-[#00008f] mr-2" />
                Billable Logged
              </span>
              <span className="font-mono font-bold">{totalBillableTeamHours.toFixed(1)}h</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center font-semibold text-slate-700">
                <span className="w-2.5 h-2.5 rounded bg-[#9333ea] mr-2" />
                Non-Billable / Leave
              </span>
              <span className="font-mono font-bold">{totalNonBillableTeamHours.toFixed(1)}h</span>
            </div>
            <div className="flex justify-between">
              <span className="flex items-center font-semibold text-slate-700">
                <span className="w-2.5 h-2.5 rounded bg-slate-200 mr-2" />
                Available Capacity
              </span>
              <span className="font-mono font-bold text-slate-500">
                {Math.max(0, totalTeamCapacity - totalLoggedTeamHours).toFixed(1)}h
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Forward Multi-Month Demand Forecast + Project Allocation Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Forward Demand Forecast Column Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center">
                <TrendingUp className="w-4 h-4 mr-2 text-[#6b3074]" />
                <span>Forward Resource Demand Forecast (Man-Days by Team)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Projected monthly demand across IA, CNT, and AI teams from active project allocations
              </p>
            </div>
            <div className="flex items-center space-x-3 text-[11px] font-semibold">
              <span className="inline-flex items-center">
                <span className="w-3 h-3 rounded bg-[#00008f] mr-1" />
                IA
              </span>
              <span className="inline-flex items-center">
                <span className="w-3 h-3 rounded bg-emerald-600 mr-1" />
                CNT
              </span>
              <span className="inline-flex items-center">
                <span className="w-3 h-3 rounded bg-[#6b3074] mr-1" />
                AI
              </span>
            </div>
          </div>

          <div className="mt-5">
            <svg viewBox={`0 0 ${Math.max(460, forecastMonths.length * 95 + 50)} 210`} className="w-full h-56">
              {[0, 50, 100, 150].map((tick) => {
                const y = 170 - (tick / maxForecastDays) * 150;
                return (
                  <g key={tick}>
                    <line x1="36" y1={y} x2={Math.max(440, forecastMonths.length * 95 + 36)} y2={y} stroke="#e2e8f0" strokeWidth="1" />
                    <text x="30" y={y + 3} textAnchor="end" className="text-[9px] font-mono fill-slate-400">
                      {tick}d
                    </text>
                  </g>
                );
              })}

              {forecastMonths.map((fm, idx) => {
                const x = 60 + idx * 92;
                const barW = 40;
                const iaH = (fm.iaDays / maxForecastDays) * 150;
                const cntH = (fm.cntDays / maxForecastDays) * 150;
                const aiH = (fm.aiDays / maxForecastDays) * 150;
                const totalH = iaH + cntH + aiH;

                const iaY = 170 - iaH;
                const cntY = iaY - cntH;
                const aiY = cntY - aiH;

                return (
                  <g key={fm.monthKey}>
                    <rect x={x} y={iaY} width={barW} height={iaH} fill="#00008f" />
                    <rect x={x} y={cntY} width={barW} height={cntH} fill="#059669" />
                    <rect x={x} y={aiY} width={barW} height={aiH} fill="#6b3074" rx="2" />
                    <text x={x + barW / 2} y={170 - totalH - 6} textAnchor="middle" className="text-[10px] font-mono font-bold fill-slate-800">
                      {fm.totalDays}d
                    </text>
                    <text x={x + barW / 2} y={188} textAnchor="middle" className="text-[10px] font-semibold fill-slate-700">
                      {fm.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Project / Activity Consumption Distribution */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center mb-1">
            <Briefcase className="w-4 h-4 mr-2 text-[#00008f]" />
            <span>Logged Effort by Project</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4">Hours logged in {formatMonthTitle(selectedMonth)}</p>

          <div className="space-y-3.5">
            {projectDemandBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400 py-8 text-center">No employee hours logged for this month yet.</p>
            ) : (
              projectDemandBreakdown.map((item) => {
                const pct = totalLoggedTeamHours > 0 ? Math.round((item.hours / totalLoggedTeamHours) * 100) : 0;
                return (
                  <div key={item.code}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-800 truncate pr-2" title={`${item.code} - ${item.name}`}>
                        <span className="font-mono text-[#00008f]">{item.code}</span>
                        {item.isProject ? ` • ${item.name}` : ''}
                      </span>
                      <span className="font-mono font-bold text-slate-700 flex-shrink-0">
                        {item.hours.toFixed(1)}h ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.isProject ? 'bg-[#00008f]' : 'bg-[#9333ea]'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Employee Detail Cards with Daily Heatmap Strip */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Employee Details &amp; Daily Workload Heatmap ({formatMonthTitle(selectedMonth)})
            </h3>
            <p className="text-xs text-slate-500">
              Individual timesheet stats, assigned projects, and day-by-day 7.5h workload strip
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[10px] font-semibold text-slate-600">
            <span className="inline-flex items-center"><span className="w-2.5 h-2.5 rounded bg-slate-200 mr-1" />0h</span>
            <span className="inline-flex items-center"><span className="w-2.5 h-2.5 rounded bg-blue-400 mr-1" />0.5–5.5h</span>
            <span className="inline-flex items-center"><span className="w-2.5 h-2.5 rounded bg-emerald-500 mr-1" />6–7.5h</span>
            <span className="inline-flex items-center"><span className="w-2.5 h-2.5 rounded bg-rose-600 mr-1" />&gt;7.5h</span>
          </div>
        </div>

        <div className="divide-y divide-slate-200">
          {filteredEmployees.map((emp) => {
            const initials = emp.name
              .split(' ')
              .map((n) => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();

            return (
              <div key={emp.id} className="p-5 hover:bg-slate-50/70 transition-colors space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Profile Info */}
                  <div className="flex items-start space-x-3.5">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#6b3074] to-[#00008f] text-white font-bold flex items-center justify-center text-sm shadow-sm flex-shrink-0">
                      {initials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold text-slate-900">{emp.name}</h4>
                        {emp.employeeId && (
                          <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded">
                            ID: {emp.employeeId}
                          </span>
                        )}
                        <span className="text-[11px] font-bold bg-purple-50 text-[#6b3074] border border-purple-200 px-2 py-0.5 rounded-full">
                          {emp.roleLabel}
                        </span>
                        <span className="text-[11px] text-slate-500">{emp.department}</span>
                      </div>
                      <p className="text-xs text-slate-500 font-mono">{emp.email}</p>

                      {/* Assigned Projects Pills */}
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <span className="text-[10px] font-bold uppercase text-slate-400 mr-1">Assigned:</span>
                        {emp.assignedProjects.map((p) => (
                          <span
                            key={p.id}
                            className="text-[10px] font-mono font-bold bg-blue-50 text-[#00008f] border border-blue-200 px-2 py-0.5 rounded"
                            title={p.projectName}
                          >
                            {p.projectCode}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Stats Badges */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Total Logged</span>
                      <span className="text-sm font-black text-slate-900 font-mono">{emp.totalHours.toFixed(1)}h</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Billable / Non</span>
                      <span className="text-xs font-bold text-[#00008f] font-mono">
                        {emp.billableHours.toFixed(0)}h / {emp.nonBillableHours.toFixed(0)}h
                      </span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Utilization</span>
                      <span className="text-sm font-black text-emerald-700">{emp.utilizationPct}%</span>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase block">Timesheet</span>
                      <span
                        className={`text-xs font-bold ${
                          emp.sheetStatus === 'Submitted'
                            ? 'text-emerald-700'
                            : emp.sheetStatus === 'Draft'
                            ? 'text-amber-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {emp.sheetStatus}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Daily Workload Heatmap Strip (Day 1 to End of Month) */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                    <span className="font-semibold">Daily Effort Heatmap ({emp.activeDays} active days logged)</span>
                    {emp.overLimitDays.length > 0 && (
                      <span className="text-rose-600 font-bold">
                        Exceeded 7.5h on: {emp.overLimitDays.map((d) => d.dayNum).join(', ')}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-15 sm:grid-cols-31 gap-1" style={{ gridTemplateColumns: `repeat(${monthDays.length}, minmax(0, 1fr))` }}>
                    {monthDays.map((d) => {
                      const hrs = emp.dailyTotals[d.iso] || 0;
                      let colorCls = d.isWeekend ? 'bg-slate-100 text-slate-300' : 'bg-slate-200/80 text-slate-500';
                      if (hrs > MAX_DAILY_HOURS) {
                        colorCls = 'bg-rose-600 text-white font-bold';
                      } else if (hrs >= 6) {
                        colorCls = 'bg-emerald-500 text-white font-bold';
                      } else if (hrs > 0) {
                        colorCls = 'bg-blue-400 text-white font-bold';
                      }
                      return (
                        <div
                          key={d.iso}
                          title={`${d.weekday} ${d.iso}: ${hrs.toFixed(2)}h`}
                          className={`h-7 rounded flex flex-col items-center justify-center text-[9px] font-mono ${colorCls}`}
                        >
                          <span>{d.dayNum}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

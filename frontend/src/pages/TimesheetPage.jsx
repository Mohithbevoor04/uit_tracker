import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Save,
  Send,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Briefcase,
  Clock,
  Calendar,
  BarChart3,
  Table2
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';
import EmployeeAnalyticsView from '../components/EmployeeAnalyticsView';

const MAX_DAILY_HOURS = 7.5;

const NON_BILLABLE_ACTIVITIES = [
  'Sick Leave',
  'Casual Leave',
  'Optional Leave',
  'Maternity Leave',
  'Break',
  'Lunch/Dinner',
  'ADHOC',
  'Meetings',
  'Interview',
  'Training',
  'Demo'
];

const PROJECT_ACTIVITIES = [
  'Project Kickoff & Infrastructure Setup',
  'Design',
  'Build & Unit Testing',
  'Integration Testing',
  'User Acceptance Testing (UAT)',
  'Production Implementation',
  'Hypercare',
  'Go Live',
  'Meetings'
];

function getDaysInMonth(monthKey) {
  const [yearStr, monthStr] = monthKey.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr); // 1-12
  const daysCount = new Date(year, month, 0).getDate();
  const days = [];
  for (let d = 1; d <= daysCount; d++) {
    const dateObj = new Date(year, month - 1, d);
    const iso = `${yearStr}-${monthStr}-${String(d).padStart(2, '0')}`;
    const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const shortDate = `${monthStr}/${String(d).padStart(2, '0')}`;
    const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
    days.push({ iso, weekday, shortDate, isWeekend, dayNum: d });
  }
  return days;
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

export default function TimesheetPage({ initialTab = 'grid', basePath = '' }) {
  const navigate = useNavigate();
  const {
    currentUser,
    monthlyTimesheets,
    getAssignedProjectsForUser,
    saveMonthlyTimesheetSheet,
    addToast
  } = useProject();

  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const assignedProjects = useMemo(
    () => getAssignedProjectsForUser(currentUser),
    [getAssignedProjectsForUser, currentUser]
  );

  const monthDays = useMemo(() => getDaysInMonth(selectedMonth), [selectedMonth]);

  const sheetKey = `${currentUser?.id}::${selectedMonth}`;
  const storedSheet = monthlyTimesheets[sheetKey];

  const defaultRows = useMemo(() => {
    const firstProj = assignedProjects[0]?.projectCode || '';
    return [
      {
        id: 'row-init-1',
        projectOrActivity: firstProj,
        billingAction: firstProj ? 'Billable' : 'Non-Billable',
        activity: firstProj ? 'Build & Unit Testing' : '',
        dailyHours: {},
        notes: ''
      }
    ];
  }, [assignedProjects]);

  const rows = storedSheet?.rows || defaultRows;
  const sheetStatus = storedSheet?.status || 'Draft';
  const isSubmitted = sheetStatus === 'Submitted';

  const updateRows = (nextRows, nextStatus = sheetStatus, toastMsg = null) => {
    saveMonthlyTimesheetSheet(
      currentUser.id,
      selectedMonth,
      {
        status: nextStatus,
        rows: nextRows,
        updatedAt: new Date().toISOString().slice(0, 10)
      },
      toastMsg
    );
  };

  const handleAddRow = () => {
    const newRow = {
      id: `row-${Date.now()}`,
      projectOrActivity: '',
      billingAction: 'Non-Billable',
      activity: '',
      dailyHours: {},
      notes: ''
    };
    updateRows([...rows, newRow], 'Draft');
  };

  const handleDeleteRow = (rowId) => {
    if (rows.length <= 1) {
      updateRows(
        [
          {
            id: `row-${Date.now()}`,
            projectOrActivity: '',
            billingAction: 'Non-Billable',
            activity: '',
            dailyHours: {},
            notes: ''
          }
        ],
        'Draft'
      );
      return;
    }
    updateRows(rows.filter((r) => r.id !== rowId), 'Draft');
  };

  const handleProjectOrActivityChange = (rowId, val) => {
    const isNonBillable = NON_BILLABLE_ACTIVITIES.includes(val);
    const nextRows = rows.map((r) => {
      if (r.id !== rowId) return r;
      return {
        ...r,
        projectOrActivity: val,
        billingAction: isNonBillable ? 'Non-Billable' : val ? 'Billable' : 'Non-Billable',
        activity: isNonBillable ? val : r.activity || 'Build & Unit Testing'
      };
    });
    updateRows(nextRows, 'Draft');
  };

  const handleRowFieldChange = (rowId, field, value) => {
    const nextRows = rows.map((r) => (r.id === rowId ? { ...r, [field]: value } : r));
    updateRows(nextRows, 'Draft');
  };

  const handleDayHourChange = (rowId, isoDate, rawVal) => {
    const parsed = rawVal === '' ? 0 : Math.max(0, Number(rawVal) || 0);

    // Compute what the day's total would become
    const otherRowsTotal = rows.reduce((sum, r) => {
      if (r.id === rowId) return sum;
      return sum + (Number(r.dailyHours?.[isoDate]) || 0);
    }, 0);
    const projectedDayTotal = otherRowsTotal + parsed;

    if (projectedDayTotal > MAX_DAILY_HOURS) {
      addToast(
        `Warning: ${isoDate} reaches ${projectedDayTotal.toFixed(2)} hrs, exceeding the ${MAX_DAILY_HOURS} hrs/day maximum!`,
        'error'
      );
    }

    const nextRows = rows.map((r) => {
      if (r.id !== rowId) return r;
      return {
        ...r,
        dailyHours: {
          ...(r.dailyHours || {}),
          [isoDate]: rawVal === '' ? '' : parsed
        }
      };
    });
    updateRows(nextRows, 'Draft');
  };

  // Daily totals across all rows
  const dailyTotals = useMemo(() => {
    const map = {};
    monthDays.forEach((d) => {
      map[d.iso] = rows.reduce((sum, r) => sum + (Number(r.dailyHours?.[d.iso]) || 0), 0);
    });
    return map;
  }, [monthDays, rows]);

  const overLimitDays = useMemo(
    () => monthDays.filter((d) => (dailyTotals[d.iso] || 0) > MAX_DAILY_HOURS),
    [monthDays, dailyTotals]
  );

  const rowTotals = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      map[r.id] = monthDays.reduce((sum, d) => sum + (Number(r.dailyHours?.[d.iso]) || 0), 0);
    });
    return map;
  }, [rows, monthDays]);

  const grandTotalHours = Object.values(rowTotals).reduce((s, v) => s + v, 0);
  const billableHours = rows
    .filter((r) => r.billingAction === 'Billable')
    .reduce((s, r) => s + (rowTotals[r.id] || 0), 0);
  const nonBillableHours = grandTotalHours - billableHours;

  const handleSaveDraft = () => {
    updateRows(rows, 'Draft', `Timesheet saved as Draft for ${formatMonthTitle(selectedMonth)}.`);
  };

  const handleSubmitTimesheet = () => {
    if (overLimitDays.length > 0) {
      addToast(
        `Cannot submit: ${overLimitDays.length} day(s) exceed the ${MAX_DAILY_HOURS} hrs/day limit (${overLimitDays.map((d) => d.shortDate).join(', ')}).`,
        'error'
      );
      return;
    }
    if (grandTotalHours <= 0) {
      addToast('Please log working hours before submitting the monthly timesheet.', 'error');
      return;
    }
    updateRows(
      rows,
      'Submitted',
      `Monthly Timesheet (${grandTotalHours.toFixed(2)} hrs) submitted for ${formatMonthTitle(selectedMonth)}!`
    );
  };

  return (
    <div className="max-w-[96rem] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-5">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight flex items-center space-x-2">
            <span>Timesheet</span>
            <span
              className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                isSubmitted
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {sheetStatus}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Month-wise time tracking for projects assigned to <strong>{currentUser?.name}</strong> • Max limit:{' '}
            <strong className="text-rose-700">{MAX_DAILY_HOURS} hrs/day</strong>
          </p>
        </div>

        {/* Month Navigation Bar */}
        <div className="flex items-center space-x-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5 shadow-sm self-start md:self-auto">
          <button
            type="button"
            onClick={() => setSelectedMonth(shiftMonth(selectedMonth, -1))}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600 flex items-center text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden sm:inline ml-0.5">Prev</span>
          </button>

          <div className="flex items-center space-x-2 px-2">
            <Calendar className="w-4 h-4 text-[#00008f]" />
            <span className="text-sm font-bold text-slate-800 whitespace-nowrap">
              Month: {formatMonthTitle(selectedMonth)}
            </span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => e.target.value && setSelectedMonth(e.target.value)}
              className="text-xs border border-slate-200 rounded px-1.5 py-0.5 text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#00008f]"
              title="Jump to month"
            />
          </div>

          <button
            type="button"
            onClick={() => setSelectedMonth(shiftMonth(selectedMonth, 1))}
            className="p-1.5 rounded hover:bg-slate-100 text-slate-600 flex items-center text-xs font-semibold"
          >
            <span className="hidden sm:inline mr-0.5">Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Employee Tab Switcher: Timesheet Grid vs Work Analytics (Graphs) */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-0">
        <button
          type="button"
          onClick={() => {
            setActiveTab('grid');
            navigate(basePath || '/');
          }}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center space-x-2 ${
            activeTab === 'grid'
              ? 'border-[#00008f] text-[#00008f] bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Table2 className="w-4 h-4" />
          <span>Timesheet Entry Grid</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('analytics');
            navigate(`${basePath}/analytics`);
          }}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-colors flex items-center space-x-2 ${
            activeTab === 'analytics'
              ? 'border-[#6b3074] text-[#6b3074] bg-white rounded-t-lg'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Work Analytics &amp; Graphs</span>
        </button>
      </div>

      {activeTab === 'analytics' ? (
        <EmployeeAnalyticsView
          selectedMonthTitle={formatMonthTitle(selectedMonth)}
          monthDays={monthDays}
          rows={rows}
          dailyTotals={dailyTotals}
          rowTotals={rowTotals}
          assignedProjects={assignedProjects}
          sheetStatus={sheetStatus}
        />
      ) : (
        <>

      {/* Assigned Projects Strip + Month KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center">
              <Briefcase className="w-3.5 h-3.5 mr-1.5 text-[#00008f]" />
              <span>Projects Assigned to {currentUser?.name} ({assignedProjects.length})</span>
            </h2>
            <span className="text-[11px] text-slate-400">Available in Project / Activity dropdown below</span>
          </div>

          {assignedProjects.length === 0 ? (
            <p className="text-xs text-slate-400">No billable projects assigned to your profile yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {assignedProjects.map((proj) => {
                const projHours = rows
                  .filter((r) => r.projectOrActivity === proj.projectCode)
                  .reduce((sum, r) => sum + (rowTotals[r.id] || 0), 0);

                return (
                  <div
                    key={proj.id}
                    className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-mono font-bold text-[11px] text-[#00008f]">{proj.projectCode}</div>
                      <div className="text-xs font-semibold text-slate-800 truncate" title={proj.projectName}>
                        {proj.projectName}
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span
                        className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                          proj.status === 'Closed'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-blue-50 text-blue-700 border-blue-200'
                        }`}
                      >
                        {proj.status}
                      </span>
                      <div className="text-[11px] font-mono font-bold text-slate-700 mt-0.5">
                        {projHours.toFixed(2)}h
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Monthly Total Summary Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Monthly Hours</span>
            <Clock className="w-4 h-4 text-[#6b3074]" />
          </div>
          <p className="text-2xl font-black text-slate-900 my-1">
            {grandTotalHours.toFixed(2)} <span className="text-xs font-semibold text-slate-500">hrs</span>
          </p>
          <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100">
            <span className="text-emerald-700 font-semibold">Billable: {billableHours.toFixed(1)}h</span>
            <span className="text-slate-500 font-semibold">Non-Bill: {nonBillableHours.toFixed(1)}h</span>
          </div>
        </div>
      </div>

      {/* Warning Banner when any day exceeds 7.5 hours */}
      {overLimitDays.length > 0 && (
        <div className="bg-rose-50 border-2 border-rose-400 rounded-xl p-4 flex items-start space-x-3 shadow-sm">
          <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
          <div className="text-xs text-rose-900 space-y-1">
            <p className="font-extrabold text-sm text-rose-800">
              Maximum Working Hours Exceeded ({MAX_DAILY_HOURS} hrs/day limit)
            </p>
            <p>
              Employee working hours cannot exceed <strong>{MAX_DAILY_HOURS} hours per day</strong>. Please adjust entries on:{' '}
              <strong>
                {overLimitDays
                  .map((d) => `${d.weekday} ${d.shortDate} (${dailyTotals[d.iso].toFixed(2)}h)`)
                  .join(', ')}
              </strong>
              . Submission is blocked until daily totals are at or below {MAX_DAILY_HOURS} hours.
            </p>
          </div>
        </div>
      )}

      {/* Spreadsheet-style Monthly Timesheet Grid matching uploaded screenshot */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#2f5597] text-white font-bold border-b border-blue-900">
                <th className="py-3 px-3 min-w-[215px] sticky left-0 z-20 bg-[#2f5597] border-r border-blue-700">
                  Project / Activity
                </th>
                <th className="py-3 px-2.5 min-w-[105px] border-r border-blue-700">Billing Action</th>
                <th className="py-3 px-2.5 min-w-[165px] border-r border-blue-700">Activity</th>
                {monthDays.map((d) => {
                  const dayTotal = dailyTotals[d.iso] || 0;
                  const isOver = dayTotal > MAX_DAILY_HOURS;
                  return (
                    <th
                      key={d.iso}
                      className={`py-2 px-1.5 text-center min-w-[60px] border-r border-blue-700 ${
                        isOver
                          ? 'bg-rose-700 text-white'
                          : d.isWeekend
                          ? 'bg-[#24437a] text-blue-200'
                          : ''
                      }`}
                    >
                      <div className="text-[10px] font-semibold opacity-90">{d.weekday}</div>
                      <div className="text-[11px] font-bold">{d.shortDate}</div>
                    </th>
                  );
                })}
                <th className="py-3 px-3 text-right min-w-[72px] border-r border-blue-700">Total</th>
                <th className="py-3 px-3 min-w-[150px] border-r border-blue-700">Notes</th>
                <th className="py-3 px-2 text-center min-w-[44px]">Del</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-200">
              {rows.map((row) => {
                const isNonBillable = NON_BILLABLE_ACTIVITIES.includes(row.projectOrActivity);
                const activityList = isNonBillable ? NON_BILLABLE_ACTIVITIES : PROJECT_ACTIVITIES;

                return (
                  <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Project / Activity Select */}
                    <td className="py-2 px-2.5 sticky left-0 z-10 bg-white border-r border-slate-200">
                      <select
                        disabled={isSubmitted}
                        value={row.projectOrActivity}
                        onChange={(e) => handleProjectOrActivityChange(row.id, e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f] disabled:bg-slate-100"
                      >
                        <option value="">Select Project / Activity</option>
                        <optgroup label="Assigned Projects">
                          {assignedProjects.map((p) => (
                            <option key={p.id} value={p.projectCode}>
                              {p.projectCode} — {p.projectName}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="Non-Billable Activities">
                          {NON_BILLABLE_ACTIVITIES.map((act) => (
                            <option key={act} value={act}>
                              {act}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </td>

                    {/* Billing Action */}
                    <td className="py-2 px-2.5 border-r border-slate-200">
                      <select
                        disabled={isSubmitted}
                        value={row.billingAction}
                        onChange={(e) => handleRowFieldChange(row.id, 'billingAction', e.target.value)}
                        className={`w-full border rounded px-2 py-1 text-[11px] font-bold focus:outline-none ${
                          row.billingAction === 'Billable'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-slate-100 text-slate-700 border-slate-300'
                        }`}
                      >
                        <option value="Billable">Billable</option>
                        <option value="Non-Billable">Non-Billable</option>
                      </select>
                    </td>

                    {/* Activity Dropdown */}
                    <td className="py-2 px-2.5 border-r border-slate-200">
                      <select
                        disabled={isSubmitted}
                        value={row.activity}
                        onChange={(e) => handleRowFieldChange(row.id, 'activity', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-700 focus:ring-1 focus:ring-[#00008f] disabled:bg-slate-100"
                      >
                        <option value="">Select Activity</option>
                        {activityList.map((act) => (
                          <option key={act} value={act}>
                            {act}
                          </option>
                        ))}
                      </select>
                    </td>

                    {/* Day cells across the entire month */}
                    {monthDays.map((d) => {
                      const val = row.dailyHours?.[d.iso] ?? '';
                      const dayTotal = dailyTotals[d.iso] || 0;
                      const isOver = dayTotal > MAX_DAILY_HOURS;

                      return (
                        <td
                          key={d.iso}
                          className={`py-1.5 px-1 text-center border-r border-slate-100 ${
                            isOver ? 'bg-rose-50' : d.isWeekend ? 'bg-slate-50' : ''
                          }`}
                        >
                          <input
                            type="number"
                            disabled={isSubmitted}
                            step="0.5"
                            min="0"
                            max="24"
                            placeholder="0"
                            value={val}
                            onChange={(e) => handleDayHourChange(row.id, d.iso, e.target.value)}
                            className={`w-12 text-center border rounded px-1 py-1 text-xs font-mono font-semibold focus:outline-none focus:ring-1 disabled:bg-slate-100 ${
                              isOver
                                ? 'border-rose-500 bg-rose-100 text-rose-800 focus:ring-rose-500'
                                : Number(val) > 0
                                ? 'border-blue-300 bg-blue-50/50 text-[#00008f] focus:ring-[#00008f]'
                                : 'border-slate-200 bg-white text-slate-600 focus:ring-[#00008f]'
                            }`}
                          />
                        </td>
                      );
                    })}

                    {/* Row Total */}
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 border-r border-slate-200 bg-slate-50/50">
                      {(rowTotals[row.id] || 0).toFixed(2)}
                    </td>

                    {/* Notes */}
                    <td className="py-2 px-2.5 border-r border-slate-200">
                      <input
                        type="text"
                        disabled={isSubmitted}
                        value={row.notes || ''}
                        onChange={(e) => handleRowFieldChange(row.id, 'notes', e.target.value)}
                        placeholder="Notes..."
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 focus:ring-1 focus:ring-[#00008f] disabled:bg-slate-100"
                      />
                    </td>

                    {/* Delete Row */}
                    <td className="py-2 px-2 text-center">
                      <button
                        type="button"
                        disabled={isSubmitted}
                        onClick={() => handleDeleteRow(row.id)}
                        className="p-1 text-slate-400 hover:text-rose-600 disabled:opacity-40"
                        title="Remove row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>

            {/* Bottom Daily Totals Row */}
            <tfoot>
              <tr className="bg-slate-100 border-t-2 border-slate-300 font-extrabold text-xs">
                <td
                  colSpan="3"
                  className="py-3 px-4 text-right text-slate-800 uppercase tracking-wider sticky left-0 z-10 bg-slate-100 border-r border-slate-200"
                >
                  Daily Totals (Max {MAX_DAILY_HOURS}h)
                </td>
                {monthDays.map((d) => {
                  const dayTotal = dailyTotals[d.iso] || 0;
                  const isOver = dayTotal > MAX_DAILY_HOURS;
                  const isAtMax = dayTotal === MAX_DAILY_HOURS;

                  return (
                    <td
                      key={d.iso}
                      className={`py-2.5 px-1 text-center font-mono border-r border-slate-200 ${
                        isOver
                          ? 'bg-rose-600 text-white font-black'
                          : isAtMax
                          ? 'bg-emerald-100 text-emerald-800'
                          : dayTotal > 0
                          ? 'text-[#00008f]'
                          : 'text-slate-500'
                      }`}
                      title={
                        isOver
                          ? `Exceeds ${MAX_DAILY_HOURS}h limit!`
                          : isAtMax
                          ? `At ${MAX_DAILY_HOURS}h daily max`
                          : ''
                      }
                    >
                      <div>{dayTotal.toFixed(2)}</div>
                      {isOver && <div className="text-[9px] uppercase tracking-tighter">MAX!</div>}
                    </td>
                  );
                })}
                <td className="py-3 px-3 text-right font-mono text-sm text-rose-700 border-r border-slate-200">
                  {grandTotalHours.toFixed(2)}
                </td>
                <td colSpan="2" className="py-3 px-3 text-xs text-slate-600">
                  {overLimitDays.length > 0 ? (
                    <span className="text-rose-700 font-bold inline-flex items-center">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                      Over 7.5h limit
                    </span>
                  ) : isSubmitted ? (
                    <span className="text-emerald-700 font-bold inline-flex items-center">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Submitted
                    </span>
                  ) : (
                    <span className="text-slate-500">Within 7.5h/day limit</span>
                  )}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Action Buttons Footer matching screenshot: Add Row, Save, Submit Timesheet */}
        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              disabled={isSubmitted}
              onClick={handleAddRow}
              className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 px-4 py-2 rounded font-semibold text-xs shadow-sm transition-colors flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Row</span>
            </button>

            <button
              type="button"
              disabled={isSubmitted}
              onClick={handleSaveDraft}
              className="bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 px-4 py-2 rounded font-semibold text-xs shadow-sm transition-colors flex items-center space-x-1.5 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>

            <button
              type="button"
              disabled={isSubmitted || overLimitDays.length > 0}
              onClick={handleSubmitTimesheet}
              className="bg-[#2f5597] hover:bg-[#00008f] disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-5 py-2 rounded font-bold text-xs shadow-sm transition-colors flex items-center space-x-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitted ? 'Timesheet Submitted' : 'Submit Timesheet'}</span>
            </button>
          </div>

          {isSubmitted && (
            <button
              type="button"
              onClick={() => updateRows(rows, 'Draft', 'Timesheet reopened for editing.')}
              className="text-xs font-semibold text-[#00008f] hover:underline"
            >
              Reopen Month for Editing
            </button>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}

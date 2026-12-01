import React, { useState, useMemo } from 'react';
import {
  Clock,
  Plus,
  Send,
  Trash2,
  CheckCircle2,
  FileText,
  Calendar,
  Briefcase,
  Save,
  User
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';

const WORK_CATEGORIES = [
  'Infrastructure & Kickoff',
  'Design & Architecture',
  'Build & Unit Testing',
  'Integration Testing',
  'User Acceptance Testing (UAT)',
  'Production Implementation',
  'Support & Hypercare',
  'Governance & Meetings'
];

const WORK_ROLES = [
  'IA Developer',
  'IA Solution Architect',
  'AI Engineer',
  'Sr. AI Architect',
  'Business Analyst',
  'Project Manager',
  'Tester'
];

export default function TimesheetPage() {
  const {
    currentUser,
    projects,
    timesheets,
    addTimesheetEntry,
    submitTimesheetEntry,
    submitAllDraftTimesheets,
    deleteTimesheetEntry
  } = useProject();

  const [projectCode, setProjectCode] = useState(
    projects.find(p => p.status === 'In Flight')?.projectCode || projects[0]?.projectCode || ''
  );
  const [role, setRole] = useState('IA Developer');
  const [workDate, setWorkDate] = useState(new Date().toISOString().slice(0, 10));
  const [hours, setHours] = useState(8);
  const [category, setCategory] = useState('Build & Unit Testing');
  const [description, setDescription] = useState('');

  const selectedProject = useMemo(
    () => projects.find(p => p.projectCode === projectCode),
    [projects, projectCode]
  );

  const summary = useMemo(() => {
    const totalHours = timesheets.reduce((sum, t) => sum + (Number(t.hours) || 0), 0);
    const submittedCount = timesheets.filter(t => t.status === 'Submitted').length;
    const draftCount = timesheets.filter(t => t.status === 'Draft').length;
    return {
      totalHours,
      totalDays: (totalHours / 8).toFixed(1),
      submittedCount,
      draftCount
    };
  }, [timesheets]);

  const handleSaveEntry = (targetStatus) => {
    if (!projectCode || !description.trim()) return;
    addTimesheetEntry({
      employeeName: currentUser?.name || 'Employee',
      projectCode,
      projectName: selectedProject?.projectName || projectCode,
      role,
      workDate,
      hours: Number(hours) || 0,
      category,
      description: description.trim(),
      status: targetStatus
    });
    setDescription('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#6b3074] via-[#823887] to-[#00008f] rounded-xl shadow-lg p-6 text-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-purple-200 text-xs font-semibold uppercase tracking-wider mb-1">
              <span className="bg-white/20 px-2 py-0.5 rounded text-[11px]">Employee Portal</span>
              <span>•</span>
              <span>Work & Effort Timesheet</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              My Project Timesheet
            </h1>
            <p className="mt-1 text-purple-100 text-sm">
              Log daily project work hours, delivery activities, and task summaries for Delivery Lead reconciliation.
            </p>
          </div>

          <div className="bg-white/10 border border-white/20 rounded-lg px-4 py-2.5 flex items-center space-x-3">
            <div className="w-9 h-9 rounded-full bg-white text-[#6b3074] flex items-center justify-center font-bold">
              <User className="w-5 h-5" />
            </div>
            <div className="text-xs">
              <div className="font-bold text-white">{currentUser?.name}</div>
              <div className="text-purple-200">{currentUser?.department || 'Company Member'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Hours Logged</span>
          <p className="text-2xl font-black text-[#00008f] mt-1">
            {summary.totalHours} <span className="text-xs font-semibold text-slate-500">hrs</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Equivalent Man-Days</span>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {summary.totalDays} <span className="text-xs font-semibold text-slate-500">days (8h/d)</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Submitted Logs</span>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {summary.submittedCount} <span className="text-xs font-semibold text-slate-500">Entries</span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Pending Drafts</span>
          <p className="text-2xl font-black text-amber-600 mt-1">
            {summary.draftCount} <span className="text-xs font-semibold text-slate-500">Drafts</span>
          </p>
        </div>
      </div>

      {/* Log Work Entry Form */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-[#6b3074] text-white px-5 py-3 font-bold text-sm flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Log Daily Work & Project Effort</span>
          </div>
          <span className="text-xs font-normal text-purple-200">Standard workday: 8.0 hours</span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSaveEntry('Submitted');
          }}
          className="p-6 space-y-5"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Project <span className="text-rose-500">*</span>
              </label>
              <select
                value={projectCode}
                onChange={(e) => setProjectCode(e.target.value)}
                className="w-full bg-[#e8f0fe] border border-blue-200 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
                required
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.projectCode}>
                    {p.projectCode} — {p.projectName} ({p.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Assigned Role <span className="text-rose-500">*</span>
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
              >
                {WORK_ROLES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Work Phase / Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
              >
                {WORK_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center">
                <Calendar className="w-3.5 h-3.5 mr-1 text-[#00008f]" />
                <span>Work Date <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="date"
                value={workDate}
                onChange={(e) => setWorkDate(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center">
                <Clock className="w-3.5 h-3.5 mr-1 text-[#00008f]" />
                <span>Hours Worked <span className="text-rose-500">*</span></span>
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                max="24"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-[#00008f]"
                required
              />
            </div>

            <div className="flex items-end">
              <div className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-xs text-slate-600 flex items-center justify-between">
                <span>Day Equivalent:</span>
                <strong className="font-mono text-[#00008f] text-sm">
                  {((Number(hours) || 0) / 8).toFixed(2)} days
                </strong>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Work / Task Description <span className="text-rose-500">*</span>{' '}
              <span className="text-slate-400 font-normal normal-case">(Max 200 characters)</span>
            </label>
            <textarea
              rows={2}
              maxLength={200}
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 200))}
              placeholder="Summarize deliverables completed, tickets worked on, or blockers..."
              className="w-full bg-white border border-slate-300 rounded p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#00008f]"
              required
            />
            <div className="text-right text-[11px] text-slate-400 mt-1">
              {description.length} / 200 characters
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleSaveEntry('Draft')}
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 px-5 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save as Draft</span>
            </button>

            <button
              type="submit"
              className="bg-[#00008f] hover:bg-[#000070] text-white px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Timesheet Entry</span>
            </button>
          </div>
        </form>
      </div>

      {/* Logged Entries Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <FileText className="w-4 h-4 mr-2 text-[#6b3074]" />
              <span>Timesheet Log</span>
              <span className="ml-2 bg-purple-100 text-[#6b3074] text-xs font-bold px-2 py-0.5 rounded-full">
                {timesheets.length} entries
              </span>
            </h3>
          </div>

          {summary.draftCount > 0 && (
            <button
              type="button"
              onClick={submitAllDraftTimesheets}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-xs shadow-sm transition-all flex items-center space-x-1.5 self-start sm:self-auto"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Submit All Drafts ({summary.draftCount})</span>
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-semibold uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Project</th>
                <th className="py-3 px-4">Role & Category</th>
                <th className="py-3 px-4">Work Description</th>
                <th className="py-3 px-4 text-right">Hours</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              {timesheets.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-slate-400">
                    No timesheet entries logged yet. Use the form above to record your work.
                  </td>
                </tr>
              ) : (
                timesheets.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                      {item.workDate}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-[#00008f]">{item.projectCode}</div>
                      <div className="text-[11px] text-slate-500">{item.projectName}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{item.role}</div>
                      <div className="text-[11px] text-slate-500">{item.category}</div>
                    </td>
                    <td className="py-3 px-4 max-w-xs text-slate-700">{item.description}</td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {item.hours} h
                      <span className="block text-[10px] text-slate-400 font-normal">
                        ({(Number(item.hours) / 8).toFixed(2)} d)
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${
                          item.status === 'Submitted'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {item.status === 'Draft' && (
                          <button
                            type="button"
                            onClick={() => submitTimesheetEntry(item.id)}
                            className="bg-blue-50 hover:bg-blue-100 text-[#00008f] border border-blue-200 px-2.5 py-1 rounded text-[11px] font-bold"
                          >
                            Submit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteTimesheetEntry(item.id)}
                          className="p-1 hover:bg-rose-100 rounded text-slate-400 hover:text-rose-600"
                          title="Delete Entry"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

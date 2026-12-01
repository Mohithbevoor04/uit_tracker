import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { Calendar, User, CheckCircle2, Ban } from 'lucide-react';

export default function ProjectScheduleTab() {
  const { formData, updateSchedulePhase } = useProject();
  const schedule = formData.projectSchedule || [];

  const applicablePhases = schedule.filter((p) => !p.notRequired);
  const completedCount = applicablePhases.filter((p) => p.status === 'Completed').length;

  return (
    <div className="space-y-6">
      {/* SECTION HEADER */}
      <div className="bg-[#6b3074] text-white px-5 py-2.5 rounded font-bold text-sm tracking-wide shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Calendar className="w-4 h-4" />
          <span>Project Schedule &amp; Delivery Phases (Phase 0 – Phase 7)</span>
        </div>
        <span className="text-xs font-normal text-purple-200">
          {completedCount} / {applicablePhases.length} Active Phases Completed
        </span>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Standard 8-Phase Delivery Roadmap
            </h4>
            <p className="text-xs text-slate-500">
              Manage Start/End Dates, Responsible Person/Team, Status, Gate Approvals, and mark phases Not Required where inapplicable.
            </p>
          </div>
          <span className="text-xs font-bold text-[#00008f] bg-blue-50 border border-blue-200 px-3 py-1 rounded-full self-start sm:self-auto">
            {schedule.length} Total Phases
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4 min-w-[240px]">Phase</th>
                <th className="py-3 px-3 min-w-[135px]">Start Date</th>
                <th className="py-3 px-3 min-w-[135px]">End Date</th>
                <th className="py-3 px-3 min-w-[180px]">Responsible Person / Team</th>
                <th className="py-3 px-3 min-w-[140px]">Status</th>
                <th className="py-3 px-3 text-center min-w-[110px]">Approval</th>
                <th className="py-3 px-3 text-center min-w-[110px]">Not Required</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {schedule.map((item) => {
                const isNotReq = Boolean(item.notRequired);

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      isNotReq ? 'bg-slate-100/80 text-slate-400' : 'hover:bg-slate-50'
                    }`}
                  >
                    <td className="py-3 px-4 font-bold text-slate-800">
                      <span className={isNotReq ? 'line-through text-slate-400' : 'text-slate-800'}>
                        {item.phase}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="date"
                        disabled={isNotReq}
                        value={item.startDate || ''}
                        onChange={(e) => updateSchedulePhase(item.id, 'startDate', e.target.value)}
                        className="w-full bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-300 rounded px-2 py-1 text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                      />
                    </td>

                    <td className="py-3 px-3">
                      <input
                        type="date"
                        disabled={isNotReq}
                        value={item.endDate || ''}
                        onChange={(e) => updateSchedulePhase(item.id, 'endDate', e.target.value)}
                        className="w-full bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-300 rounded px-2 py-1 text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                      />
                    </td>

                    <td className="py-3 px-3">
                      <div className="relative">
                        <User className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          disabled={isNotReq}
                          value={item.owner || ''}
                          onChange={(e) => updateSchedulePhase(item.id, 'owner', e.target.value)}
                          placeholder="Assign person or team"
                          className="w-full bg-white disabled:bg-slate-100 disabled:text-slate-400 border border-slate-300 rounded pl-7 pr-2 py-1 text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                        />
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      {isNotReq ? (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-200 text-slate-600">
                          <Ban className="w-3 h-3 mr-1" />
                          Not Required
                        </span>
                      ) : (
                        <select
                          value={item.status}
                          onChange={(e) => updateSchedulePhase(item.id, 'status', e.target.value)}
                          className={`w-full border rounded px-2 py-1 text-xs font-bold focus:ring-1 focus:ring-[#00008f] ${
                            item.status === 'Completed'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : item.status === 'In Progress'
                              ? 'bg-blue-50 text-blue-800 border-blue-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Blocked">Blocked</option>
                        </select>
                      )}
                    </td>

                    <td className="py-3 px-3 text-center">
                      {item.approvalApplicable ? (
                        <label className="inline-flex items-center space-x-1.5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            disabled={isNotReq}
                            checked={Boolean(item.approved)}
                            onChange={(e) => updateSchedulePhase(item.id, 'approved', e.target.checked)}
                            className="w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 disabled:opacity-40"
                          />
                          <span
                            className={`text-[11px] font-bold ${
                              item.approved && !isNotReq ? 'text-emerald-700' : 'text-slate-500'
                            }`}
                          >
                            {item.approved && !isNotReq ? (
                              <span className="inline-flex items-center">
                                <CheckCircle2 className="w-3 h-3 mr-0.5" />
                                Approved
                              </span>
                            ) : (
                              'Approve'
                            )}
                          </span>
                        </label>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">N/A</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-center">
                      <label className="inline-flex items-center space-x-1.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isNotReq}
                          onChange={(e) => updateSchedulePhase(item.id, 'notRequired', e.target.checked)}
                          className="w-4 h-4 text-[#6b3074] rounded border-slate-300 focus:ring-[#6b3074]"
                        />
                        <span className="text-[11px] font-semibold text-slate-600">N/R</span>
                      </label>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

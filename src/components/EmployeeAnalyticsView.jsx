import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  PieChart,
  Layers,
  Briefcase
} from 'lucide-react';

const MAX_DAILY_HOURS = 7.5;

export default function EmployeeAnalyticsView({
  selectedMonthTitle,
  monthDays,
  rows,
  dailyTotals,
  rowTotals,
  assignedProjects,
  sheetStatus
}) {
  const [hoveredDay, setHoveredDay] = useState(null);

  // Per-day billable vs non-billable breakdown
  const dailyBreakdown = useMemo(() => {
    return monthDays.map((d) => {
      let billable = 0;
      let nonBillable = 0;
      rows.forEach((r) => {
        const hrs = Number(r.dailyHours?.[d.iso]) || 0;
        if (r.billingAction === 'Billable') {
          billable += hrs;
        } else {
          nonBillable += hrs;
        }
      });
      const total = billable + nonBillable;
      return {
        ...d,
        billable,
        nonBillable,
        total,
        isOver: total > MAX_DAILY_HOURS
      };
    });
  }, [monthDays, rows]);

  const workingDaysCount = monthDays.filter((d) => !d.isWeekend).length;
  const monthlyCapacity = workingDaysCount * MAX_DAILY_HOURS;

  const totalHours = dailyBreakdown.reduce((s, d) => s + d.total, 0);
  const billableHours = dailyBreakdown.reduce((s, d) => s + d.billable, 0);
  const nonBillableHours = dailyBreakdown.reduce((s, d) => s + d.nonBillable, 0);

  const activeLoggedDays = dailyBreakdown.filter((d) => d.total > 0).length;
  const avgDailyHours = activeLoggedDays > 0 ? totalHours / activeLoggedDays : 0;
  const overLimitDays = dailyBreakdown.filter((d) => d.isOver);
  const capacityPct = monthlyCapacity > 0 ? Math.min(100, Math.round((totalHours / monthlyCapacity) * 100)) : 0;
  const billablePct = totalHours > 0 ? Math.round((billableHours / totalHours) * 100) : 0;

  // Group hours by Project / Activity
  const projectBreakdown = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      const label = r.projectOrActivity || 'Unassigned Row';
      const hrs = rowTotals[r.id] || 0;
      if (!map[label]) {
        const proj = assignedProjects.find((p) => p.projectCode === label);
        map[label] = {
          key: label,
          title: proj ? `${proj.projectCode} — ${proj.projectName}` : label,
          billingAction: r.billingAction,
          hours: 0
        };
      }
      map[label].hours += hrs;
    });
    return Object.values(map).sort((a, b) => b.hours - a.hours);
  }, [rows, rowTotals, assignedProjects]);

  // Group hours by Activity
  const activityBreakdown = useMemo(() => {
    const map = {};
    rows.forEach((r) => {
      const act = r.activity || 'Unspecified';
      const hrs = rowTotals[r.id] || 0;
      if (!map[act]) map[act] = { name: act, hours: 0 };
      map[act].hours += hrs;
    });
    return Object.values(map)
      .filter((a) => a.hours > 0)
      .sort((a, b) => b.hours - a.hours);
  }, [rows, rowTotals]);

  // SVG Bar Chart Dimensions
  const chartMaxY = Math.max(9, ...dailyBreakdown.map((d) => Math.ceil(d.total + 1)));
  const chartHeight = 200;
  const maxLimitY = chartHeight - (MAX_DAILY_HOURS / chartMaxY) * chartHeight;

  // SVG Donut Calculations
  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const billableDash = (billablePct / 100) * donutCircumference;

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Total Logged ({selectedMonthTitle})</span>
            <Clock className="w-4 h-4 text-[#00008f]" />
          </div>
          <p className="text-2xl font-black text-slate-900 mt-1">
            {totalHours.toFixed(2)} <span className="text-xs font-semibold text-slate-500">/ {monthlyCapacity.toFixed(0)}h cap</span>
          </p>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-[#00008f] rounded-full transition-all duration-500"
              style={{ width: `${capacityPct}%` }}
            />
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">{capacityPct}% of monthly working capacity</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Daily Average</span>
            <BarChart3 className="w-4 h-4 text-[#6b3074]" />
          </div>
          <p className="text-2xl font-black text-[#6b3074] mt-1">
            {avgDailyHours.toFixed(2)} <span className="text-xs font-semibold text-slate-500">hrs / active day</span>
          </p>
          <span className="text-[11px] text-slate-500 mt-2 block">
            {activeLoggedDays} working day(s) logged • Max {MAX_DAILY_HOURS}h/day
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>Billable Ratio</span>
            <PieChart className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">
            {billablePct}% <span className="text-xs font-semibold text-slate-500">Billable</span>
          </p>
          <span className="text-[11px] text-slate-500 mt-2 block">
            {billableHours.toFixed(1)}h Billable • {nonBillableHours.toFixed(1)}h Non-Billable
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 uppercase">
            <span>7.5h Cap Compliance</span>
            {overLimitDays.length > 0 ? (
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
          </div>
          <p className={`text-2xl font-black mt-1 ${overLimitDays.length > 0 ? 'text-rose-700' : 'text-emerald-700'}`}>
            {overLimitDays.length === 0 ? 'Compliant' : `${overLimitDays.length} Alert(s)`}
          </p>
          <span className="text-[11px] text-slate-500 mt-2 block">
            Status: <strong className="text-slate-700">{sheetStatus}</strong>
          </span>
        </div>
      </div>

      {/* Pictorial Chart 1: Daily Hours Bar Chart across the Month */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <BarChart3 className="w-4 h-4 mr-2 text-[#00008f]" />
              <span>Daily Working Hours Breakdown — {selectedMonthTitle}</span>
            </h3>
            <p className="text-xs text-slate-500">
              Stacked daily hours against the mandatory {MAX_DAILY_HOURS}h/day ceiling. Hover any day bar to inspect details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold">
            <span className="inline-flex items-center">
              <span className="w-3 h-3 rounded bg-[#00008f] mr-1.5" />
              Billable
            </span>
            <span className="inline-flex items-center">
              <span className="w-3 h-3 rounded bg-[#9333ea] mr-1.5" />
              Non-Billable
            </span>
            <span className="inline-flex items-center">
              <span className="w-3 h-3 rounded bg-rose-600 mr-1.5" />
              Exceeds {MAX_DAILY_HOURS}h
            </span>
            <span className="inline-flex items-center text-rose-700">
              <span className="w-4 border-t-2 border-dashed border-rose-500 mr-1.5" />
              {MAX_DAILY_HOURS}h Limit
            </span>
          </div>
        </div>

        {/* Interactive Hover Readout */}
        <div className="mt-4 mb-2 min-h-[28px] flex items-center justify-between bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 text-xs">
          {hoveredDay ? (
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-bold text-slate-800">
                {hoveredDay.weekday}, {hoveredDay.iso}
              </span>
              <span className="text-[#00008f] font-semibold">
                Billable: <strong>{hoveredDay.billable.toFixed(2)}h</strong>
              </span>
              <span className="text-purple-700 font-semibold">
                Non-Billable: <strong>{hoveredDay.nonBillable.toFixed(2)}h</strong>
              </span>
              <span className={`font-bold ${hoveredDay.isOver ? 'text-rose-700' : 'text-emerald-700'}`}>
                Total: {hoveredDay.total.toFixed(2)}h {hoveredDay.isOver ? `(Over by ${(hoveredDay.total - MAX_DAILY_HOURS).toFixed(2)}h!)` : ''}
              </span>
            </div>
          ) : (
            <span className="text-slate-400">Hover over a day column below to see Billable / Non-Billable hour details.</span>
          )}
        </div>

        {/* Responsive SVG Column Chart */}
        <div className="overflow-x-auto pt-4">
          <div className="min-w-[760px] relative">
            <svg viewBox={`0 0 ${monthDays.length * 28 + 40} ${chartHeight + 35}`} className="w-full h-60 overflow-visible">
              {/* Horizontal Grid Lines */}
              {[0, 2.5, 5, 7.5, chartMaxY].map((val) => {
                const y = chartHeight - (val / chartMaxY) * chartHeight;
                const isLimit = val === MAX_DAILY_HOURS;
                return (
                  <g key={val}>
                    <line
                      x1="32"
                      y1={y}
                      x2={monthDays.length * 28 + 36}
                      y2={y}
                      stroke={isLimit ? '#e11d48' : '#e2e8f0'}
                      strokeWidth={isLimit ? '1.5' : '1'}
                      strokeDasharray={isLimit ? '5 4' : undefined}
                    />
                    <text
                      x="26"
                      y={y + 3}
                      textAnchor="end"
                      className={`text-[9px] font-mono ${isLimit ? 'fill-rose-600 font-bold' : 'fill-slate-400'}`}
                    >
                      {val}h
                    </text>
                  </g>
                );
              })}

              {/* Label for 7.5h limit line */}
              <text
                x={monthDays.length * 28 + 34}
                y={maxLimitY - 4}
                textAnchor="end"
                className="text-[9px] font-bold fill-rose-600"
              >
                Max {MAX_DAILY_HOURS}h
              </text>

              {/* Daily Stacked Bars */}
              {dailyBreakdown.map((d, idx) => {
                const x = 38 + idx * 28;
                const barW = 16;
                const totalH = (d.total / chartMaxY) * chartHeight;
                const billableH = (d.billable / chartMaxY) * chartHeight;
                const nonBillableH = (d.nonBillable / chartMaxY) * chartHeight;

                const billableY = chartHeight - billableH;
                const nonBillableY = chartHeight - billableH - nonBillableH;

                return (
                  <g
                    key={d.iso}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredDay(d)}
                    onMouseLeave={() => setHoveredDay(null)}
                  >
                    {/* Weekend subtle column highlight */}
                    {d.isWeekend && (
                      <rect x={x - 4} y={0} width={barW + 8} height={chartHeight} fill="#f8fafc" rx="2" />
                    )}

                    {/* Hover hit area */}
                    <rect x={x - 4} y={0} width={barW + 8} height={chartHeight + 25} fill="transparent" />

                    {d.total > 0 && (
                      <>
                        {d.isOver ? (
                          <rect
                            x={x}
                            y={chartHeight - totalH}
                            width={barW}
                            height={totalH}
                            rx="3"
                            fill="#e11d48"
                          />
                        ) : (
                          <>
                            {d.billable > 0 && (
                              <rect
                                x={x}
                                y={billableY}
                                width={barW}
                                height={billableH}
                                rx={d.nonBillable === 0 ? '3' : '0'}
                                fill="#00008f"
                              />
                            )}
                            {d.nonBillable > 0 && (
                              <rect
                                x={x}
                                y={nonBillableY}
                                width={barW}
                                height={nonBillableH}
                                rx="3"
                                fill="#9333ea"
                              />
                            )}
                          </>
                        )}
                        <text
                          x={x + barW / 2}
                          y={chartHeight - totalH - 4}
                          textAnchor="middle"
                          className={`text-[8px] font-mono font-bold ${
                            d.isOver ? 'fill-rose-700' : 'fill-slate-700'
                          }`}
                        >
                          {d.total % 1 === 0 ? d.total : d.total.toFixed(1)}
                        </text>
                      </>
                    )}

                    {/* X-axis day number */}
                    <text
                      x={x + barW / 2}
                      y={chartHeight + 14}
                      textAnchor="middle"
                      className={`text-[9px] font-semibold ${
                        d.isOver
                          ? 'fill-rose-600 font-bold'
                          : d.isWeekend
                          ? 'fill-slate-400'
                          : 'fill-slate-600'
                      }`}
                    >
                      {d.dayNum}
                    </text>
                    <text
                      x={x + barW / 2}
                      y={chartHeight + 25}
                      textAnchor="middle"
                      className="text-[7px] fill-slate-400"
                    >
                      {d.weekday.slice(0, 2)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Bottom Row: Donut + Project Bars + Activity Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donut Chart: Billable vs Non-Billable */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center">
              <PieChart className="w-4 h-4 mr-2 text-[#6b3074]" />
              <span>Billable vs Non-Billable Split</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Distribution of logged hours</p>
          </div>

          <div className="flex items-center justify-center my-6">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle
                  cx="60"
                  cy="60"
                  r={donutRadius}
                  fill="none"
                  stroke={totalHours > 0 ? '#9333ea' : '#e2e8f0'}
                  strokeWidth="16"
                />
                {totalHours > 0 && (
                  <circle
                    cx="60"
                    cy="60"
                    r={donutRadius}
                    fill="none"
                    stroke="#00008f"
                    strokeWidth="16"
                    strokeDasharray={`${billableDash} ${donutCircumference}`}
                    strokeLinecap="butt"
                  />
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xl font-black text-slate-900">{billablePct}%</span>
                <span className="text-[10px] font-bold uppercase text-slate-500">Billable</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 text-xs pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="flex items-center font-semibold text-slate-700">
                <span className="w-3 h-3 rounded bg-[#00008f] mr-2" />
                Billable Project Work
              </span>
              <span className="font-mono font-bold text-slate-900">{billableHours.toFixed(2)}h</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center font-semibold text-slate-700">
                <span className="w-3 h-3 rounded bg-[#9333ea] mr-2" />
                Non-Billable / Leave / Admin
              </span>
              <span className="font-mono font-bold text-slate-900">{nonBillableHours.toFixed(2)}h</span>
            </div>
          </div>
        </div>

        {/* Hours by Assigned Project / Activity */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center mb-1">
            <Briefcase className="w-4 h-4 mr-2 text-[#00008f]" />
            <span>Hours by Project &amp; Task</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4">Share of time across assigned engagements</p>

          <div className="space-y-3.5">
            {projectBreakdown.filter((p) => p.hours > 0).length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No hours logged yet for {selectedMonthTitle}.</p>
            ) : (
              projectBreakdown
                .filter((p) => p.hours > 0)
                .map((item) => {
                  const pct = totalHours > 0 ? Math.round((item.hours / totalHours) * 100) : 0;
                  const isBill = item.billingAction === 'Billable';
                  return (
                    <div key={item.key}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-slate-800 truncate pr-2" title={item.title}>
                          {item.title}
                        </span>
                        <span className="font-mono font-bold text-slate-700 flex-shrink-0">
                          {item.hours.toFixed(1)}h ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${isBill ? 'bg-[#00008f]' : 'bg-[#9333ea]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
            )}
          </div>
        </div>

        {/* Effort by Delivery Activity */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center mb-1">
            <Layers className="w-4 h-4 mr-2 text-emerald-700" />
            <span>Effort by Work Activity</span>
          </h3>
          <p className="text-xs text-slate-500 mb-4">Phase and operational focus distribution</p>

          <div className="space-y-3.5">
            {activityBreakdown.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No activity hours logged yet.</p>
            ) : (
              activityBreakdown.map((act) => {
                const pct = totalHours > 0 ? Math.round((act.hours / totalHours) * 100) : 0;
                return (
                  <div key={act.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-semibold text-slate-800 truncate pr-2">{act.name}</span>
                      <span className="font-mono font-bold text-emerald-700 flex-shrink-0">
                        {act.hours.toFixed(1)}h ({pct}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

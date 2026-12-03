import React, { useState, useMemo } from 'react';
import { useProject, getRoleDepartment, convertToEur } from '../../context/ProjectContext';
import {
  GitBranch,
  AlertTriangle,
  ArrowRight,
  Plus,
  Trash2,
  Layers,
  CheckCircle2
} from 'lucide-react';
import MemberSelect from '../../components/MemberSelect';

export default function ProjectExtensionTab() {
  const {
    formData,
    setFormData,
    updateExtensionRateRow,
    addExtensionRateRow,
    removeExtensionRateRow,
    addToast
  } = useProject();

  const ext = formData.projectExtension;
  const currency = formData.projectCosting.currency || 'EUR';
  const extensionRateTable = ext.extensionRateTable || [];

  const [reason, setReason] = useState(ext.extensionReason);
  const [days, setDays] = useState(ext.extensionDays);
  const [budget, setBudget] = useState(ext.additionalBudget);
  const [targetDate, setTargetDate] = useState(ext.targetEndDate);
  const [requestedBy, setRequestedBy] = useState(ext.requestedBy || 'Snehal Hande');

  const getSymbol = (curr) => {
    switch (curr) {
      case 'USD': return '$';
      case 'GBP': return '£';
      case 'INR': return '₹';
      case 'CHF': return 'Fr ';
      default: return '€';
    }
  };
  const symbol = getSymbol(currency);
  const isForeignCurrency = currency !== 'EUR';

  // Calculate member extension costs exactly like Project Costing
  const extensionMetrics = useMemo(() => {
    let totalExtCost = 0;
    let iaCost = 0;
    let cntCost = 0;
    let aiCost = 0;
    let totalExtDays = 0;

    extensionRateTable.forEach((row) => {
      const rowDays = Number(row.extensionDays) || 0;
      const cost =
        (Number(row.rateCard) || 0) *
        rowDays *
        ((Number(row.allocationPct) || 100) / 100);

      totalExtCost += cost;
      totalExtDays += rowDays;

      const dept = getRoleDepartment(row.role);
      if (dept === 'CNT') {
        cntCost += cost;
      } else if (dept === 'AI') {
        aiCost += cost;
      } else {
        iaCost += cost;
      }
    });

    return { totalExtCost, iaCost, cntCost, aiCost, totalExtDays };
  }, [extensionRateTable]);

  const budgetDiff = (Number(budget) || 0) - extensionMetrics.totalExtCost;
  const baseTalentCost = Number(formData.projectCosting.talentCost) || 0;
  const updatedTotalTalentCost = baseTalentCost + extensionMetrics.totalExtCost;

  const handleSyncFromMatrix = () => {
    setBudget(Math.round(extensionMetrics.totalExtCost));
    addToast('Additional Budget synced to match Member Extension Cost Matrix.', 'info');
  };

  const handleRequestExtension = (e) => {
    e.preventDefault();
    setFormData(prev => ({
      ...prev,
      projectExtension: {
        ...prev.projectExtension,
        hasExtension: true,
        extensionReason: reason,
        extensionDays: Number(days),
        additionalBudget: Number(budget),
        targetEndDate: targetDate,
        requestedBy,
        approvalStatus: 'Submitted - Pending Finance Sign-off'
      }
    }));
    addToast('Project Extension Request & updated member costing logged! Notification sent to SteerCo.', 'success');
  };

  return (
    <div className="space-y-6">
      {/* SECTION HEADER */}
      <div className="bg-[#6b3074] text-white px-5 py-2.5 rounded font-bold text-sm tracking-wide shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <GitBranch className="w-4 h-4" />
          <span>Project Extension &amp; Change Requests (PCR)</span>
        </div>
        <span className="text-xs font-normal text-purple-200">
          Scope Alterations, Additional Days &amp; Member Cost Updation
        </span>
      </div>

      {/* Extension Request Form */}
      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-6">
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-start space-x-3 text-xs text-amber-900">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="font-bold">Governance Rule:</strong> Any schedule extension exceeding 30 calendar days or budget alteration over €20,000 EUR requires explicit sign-off from both Partner PM and AXA Technology Authority.
          </div>
        </div>

        <form onSubmit={handleRequestExtension} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Reason for Extension / Scope Modification <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded p-3 text-sm text-slate-800 focus:ring-2 focus:ring-[#00008f]"
              placeholder="Detail reasons for duration alteration, unexpected dependencies, or expanded requirements..."
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Additional Duration (Days)
              </label>
              <input
                type="number"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-mono font-medium focus:ring-2 focus:ring-[#00008f]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                <span>Additional Budget ({currency})</span>
                <button
                  type="button"
                  onClick={handleSyncFromMatrix}
                  className="text-[10px] font-bold text-[#00008f] hover:underline normal-case"
                >
                  Sync from Matrix
                </button>
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center font-bold text-slate-400 text-sm">
                  {symbol}
                </span>
                <input
                  type="number"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded pl-8 pr-3 py-2 text-sm text-slate-800 font-mono font-bold focus:ring-2 focus:ring-[#00008f]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Target Extended End Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:ring-2 focus:ring-[#00008f]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Requested By (Member)
              </label>
              <MemberSelect
                value={requestedBy}
                onChange={setRequestedBy}
                placeholder="-- Select Member --"
                className="w-full bg-white border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:ring-2 focus:ring-[#00008f]"
              />
            </div>
          </div>

          {/* Departmental Extension Cost Summary Ribbon (IA first, then CNT, then AI) */}
          <div className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center">
                <Layers className="w-4 h-4 mr-1 text-[#00008f]" />
                <span>Extension Cost Breakdown by Team</span>
              </h5>
              <span className="text-[11px] text-slate-500">
                Projected New Talent Cost: <strong className="text-slate-800">{symbol}{updatedTotalTalentCost.toLocaleString()}</strong> (Base {symbol}{baseTalentCost.toLocaleString()} + Ext {symbol}{extensionMetrics.totalExtCost.toLocaleString()})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-blue-50/70 border border-blue-200 rounded-lg p-3.5 ring-1 ring-blue-300/60 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#00008f] uppercase">Extension Cost to IA Team</span>
                  <span className="text-[10px] bg-blue-100 text-[#00008f] font-bold px-2 py-0.5 rounded">
                    Solution Architect, Dev &amp; QA
                  </span>
                </div>
                <p className="text-xl font-extrabold text-blue-950 mt-1">
                  {symbol}{extensionMetrics.iaCost.toLocaleString()}
                </p>
                {isForeignCurrency && (
                  <p className="text-[11px] font-mono text-blue-700 mt-0.5">
                    ≈ €{Math.round(convertToEur(extensionMetrics.iaCost, currency)).toLocaleString()} EUR
                  </p>
                )}
              </div>

              <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-emerald-800 uppercase">Extension Cost to CNT Team</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded">
                    PM &amp; BA
                  </span>
                </div>
                <p className="text-xl font-extrabold text-emerald-900 mt-1">
                  {symbol}{extensionMetrics.cntCost.toLocaleString()}
                </p>
                {isForeignCurrency && (
                  <p className="text-[11px] font-mono text-emerald-700 mt-0.5">
                    ≈ €{Math.round(convertToEur(extensionMetrics.cntCost, currency)).toLocaleString()} EUR
                  </p>
                )}
              </div>

              <div className="bg-purple-50/70 border border-purple-200 rounded-lg p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#6b3074] uppercase">Extension Cost to AI Team</span>
                  <span className="text-[10px] bg-purple-100 text-[#6b3074] font-semibold px-2 py-0.5 rounded">
                    AI Eng &amp; Arch
                  </span>
                </div>
                <p className="text-xl font-extrabold text-purple-950 mt-1">
                  {symbol}{extensionMetrics.aiCost.toLocaleString()}
                </p>
                {isForeignCurrency && (
                  <p className="text-[11px] font-mono text-purple-700 mt-0.5">
                    ≈ €{Math.round(convertToEur(extensionMetrics.aiCost, currency)).toLocaleString()} EUR
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-slate-500 font-medium space-x-3">
              <span>
                Current Status: <span className="font-bold text-[#6b3074]">{ext.approvalStatus}</span>
              </span>
              <span className="text-slate-300">|</span>
              <span>
                Budget Variance:{' '}
                <strong className={budgetDiff >= 0 ? 'text-emerald-700' : 'text-rose-700'}>
                  {budgetDiff >= 0 ? '+' : ''}
                  {symbol}{Math.round(budgetDiff).toLocaleString()}
                </strong>
              </span>
            </div>

            <button
              type="submit"
              className="bg-[#6b3074] hover:bg-[#582660] text-white px-6 py-2.5 rounded font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center space-x-2"
            >
              <span>Submit Extension Request</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

      {/* Member Extension Rate Card & Allocation Matrix (mirrors Project Costing) */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Extension Member Rate Card &amp; Allocation Update
            </h4>
            <p className="text-xs text-slate-500">
              Formula: Extension Cost per Member = Rate Card × Additional Days × (Allocation % ÷ 100)
            </p>
          </div>

          <button
            type="button"
            onClick={addExtensionRateRow}
            className="flex items-center space-x-1.5 bg-[#00008f] hover:bg-[#000070] text-white px-3.5 py-1.5 rounded text-xs font-bold shadow-sm transition-all self-start sm:self-auto"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Member Row</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="py-3 px-4 w-40">Role</th>
                <th className="py-3 px-3 w-48">Assigned Member</th>
                <th className="py-3 px-3 w-28">Department</th>
                <th className="py-3 px-4 w-32">Rate Card ({symbol}/day)</th>
                <th className="py-3 px-4 w-32">Additional Days</th>
                <th className="py-3 px-4 w-32">Allocation %</th>
                <th className="py-3 px-4 w-36 text-right">Extension Cost</th>
                <th className="py-3 px-3 w-16 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {extensionRateTable.map((row) => {
                const cost =
                  (Number(row.rateCard) || 0) *
                  (Number(row.extensionDays) || 0) *
                  ((Number(row.allocationPct) || 100) / 100);
                const dept = getRoleDepartment(row.role);

                let deptBadge = 'bg-blue-100 text-[#00008f] border-blue-200';
                if (dept === 'AI') deptBadge = 'bg-purple-100 text-[#6b3074] border-purple-200';
                if (dept === 'CNT') deptBadge = 'bg-emerald-100 text-emerald-800 border-emerald-200';

                return (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-4 font-semibold text-slate-800">
                      <input
                        type="text"
                        value={row.role}
                        onChange={(e) => updateExtensionRateRow(row.id, 'role', e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                      />
                    </td>

                    <td className="py-2.5 px-3">
                      <MemberSelect
                        value={row.member || ''}
                        onChange={(val) => updateExtensionRateRow(row.id, 'member', val)}
                        placeholder="-- Select Member --"
                        className="w-full bg-white border border-slate-300 rounded px-2 py-1 text-xs font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                      />
                    </td>

                    <td className="py-2.5 px-3">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${deptBadge}`}>
                        {dept}
                      </span>
                    </td>

                    <td className="py-2.5 px-4">
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 font-bold text-xs">
                          {symbol}
                        </span>
                        <input
                          type="number"
                          value={row.rateCard}
                          onChange={(e) => updateExtensionRateRow(row.id, 'rateCard', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded pl-6 pr-2 py-1 text-xs font-mono font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                        />
                      </div>
                    </td>

                    <td className="py-2.5 px-4">
                      <div className="flex items-center space-x-1">
                        <input
                          type="number"
                          min="0"
                          value={row.extensionDays}
                          onChange={(e) => updateExtensionRateRow(row.id, 'extensionDays', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-mono font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                        />
                        <span className="text-[11px] text-slate-400">days</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-4">
                      <div className="flex items-center space-x-1">
                        <input
                          type="number"
                          min="1"
                          max="100"
                          value={row.allocationPct}
                          onChange={(e) => updateExtensionRateRow(row.id, 'allocationPct', Number(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-mono font-medium text-slate-800 focus:ring-1 focus:ring-[#00008f]"
                        />
                        <span className="text-[11px] text-slate-400">%</span>
                      </div>
                    </td>

                    <td className="py-2.5 px-4 text-right font-mono font-bold text-emerald-700 text-sm">
                      {symbol}{cost.toLocaleString()}
                    </td>

                    <td className="py-2.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => removeExtensionRateRow(row.id)}
                        className="text-slate-400 hover:text-rose-600 transition-colors p-1"
                        title="Remove member row"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="bg-[#f0fdf4] border-t-2 border-emerald-300 font-extrabold text-xs">
                <td colSpan="4" className="py-3 px-4 text-slate-800 uppercase tracking-wider">
                  <span className="inline-flex items-center text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 mr-1.5 text-emerald-600" />
                    Total Extension Member Cost ({extensionMetrics.totalExtDays} member-days)
                  </span>
                </td>
                <td colSpan="2" className="py-3 px-4 text-right text-slate-600 uppercase tracking-wider">
                  Total Extension Cost:
                </td>
                <td className="py-3 px-4 text-right font-mono text-base text-emerald-800">
                  {symbol}{extensionMetrics.totalExtCost.toLocaleString()}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}

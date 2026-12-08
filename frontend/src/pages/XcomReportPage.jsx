import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Download,
  Printer,
  RefreshCw,
  RotateCcw,
  FileSpreadsheet,
  AlertCircle
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';

const INITIAL_XCOM_ROWS = [
  // UKI (5 Entities)
  { id: 'uki-health', region: 'UKI', name: 'Health', target: 54, inDelivery: 19, backlog: 88, hypercareExit: 4, q1: 2, q2: 0, q3: 2, q4: 15 },
  { id: 'uki-commercial', region: 'UKI', name: 'Commercial', target: 10, inDelivery: 19, backlog: 53, hypercareExit: 0, q1: 0, q2: 0, q3: 0, q4: 9 },
  { id: 'uki-retail', region: 'UKI', name: 'Retail', target: 12, inDelivery: 0, backlog: 39, hypercareExit: 0, q1: 0, q2: 0, q3: 0, q4: 0 },
  { id: 'uki-finance', region: 'UKI', name: 'Finance', target: 6, inDelivery: 2, backlog: 1, hypercareExit: 1, q1: 1, q2: 0, q3: 0, q4: 2 },
  { id: 'uki-transversal', region: 'UKI', name: 'Commercial + Retail Transversal', target: 0, inDelivery: 0, backlog: 23, hypercareExit: 0, q1: 0, q2: 0, q3: 0, q4: 0 },

  // Non-UKI (5 Partners)
  { id: 'nuki-ahi', region: 'Non UKI', name: 'AXA Health International (AHI)', target: 5, inDelivery: 3, backlog: 0, hypercareExit: 3.5, q1: 2, q2: 1.5, q3: 0, q4: 3 },
  { id: 'nuki-de', region: 'Non UKI', name: 'AXA Germany', target: 3, inDelivery: 0, backlog: 0, hypercareExit: 3, q1: 0, q2: 0, q3: 3, q4: 1 },
  { id: 'nuki-ch', region: 'Non UKI', name: 'AXA Switzerland', target: 5, inDelivery: 5, backlog: 1, hypercareExit: 1, q1: 1, q2: 0, q3: 0, q4: 5 },
  { id: 'nuki-partners', region: 'Non UKI', name: 'AXA Partners', target: 4, inDelivery: 2, backlog: 1, hypercareExit: 3.5, q1: 0, q2: 1, q3: 2.5, q4: 2 },
  { id: 'nuki-copernic', region: 'Non UKI', name: 'Copernic & SHIP', target: 1, inDelivery: 1, backlog: 1, hypercareExit: 0, q1: 0, q2: 0, q3: 0, q4: 1 }
];

const INITIAL_CONCERNS = {
  uki: 'The new commercial model has been approved by UKI, and the contract operationalization is currently underway, with an expected completion date by mid-October. A total of key use cases remain aligned with Q4 hypercare exits, pending final sign-off and prerequisite readiness.',
  nonUki: 'Non-UKI partners remain on track against the 18 FTE offshore target (23 FTE confidence). Ongoing resource onboarding for AXA Switzerland and AXA Partners continues per Q4 rollout plan.'
};

function formatFte(val, showZero = false) {
  const n = Number(val) || 0;
  if (n === 0 && !showZero) return '-';
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(1)));
}

function getRagClass(confidence, target) {
  const t = Number(target) || 0;
  const c = Number(confidence) || 0;
  if (t <= 0) return 'bg-[#8bc34a] text-slate-900'; // Green when target is 0
  const ratio = c / t;
  if (ratio > 0.8) return 'bg-[#8bc34a] text-slate-900'; // Green (>80%)
  if (ratio >= 0.6) return 'bg-[#facc15] text-slate-900'; // Amber (60%-80%)
  return 'bg-[#dc2626] text-white'; // Red (<60%)
}

function sumRows(list) {
  return list.reduce(
    (acc, r) => ({
      target: acc.target + (Number(r.target) || 0),
      inDelivery: acc.inDelivery + (Number(r.inDelivery) || 0),
      backlog: acc.backlog + (Number(r.backlog) || 0),
      hypercareExit: acc.hypercareExit + (Number(r.hypercareExit) || 0),
      q1: acc.q1 + (Number(r.q1) || 0),
      q2: acc.q2 + (Number(r.q2) || 0),
      q3: acc.q3 + (Number(r.q3) || 0),
      q4: acc.q4 + (Number(r.q4) || 0)
    }),
    { target: 0, inDelivery: 0, backlog: 0, hypercareExit: 0, q1: 0, q2: 0, q3: 0, q4: 0 }
  );
}

export default function XcomReportPage() {
  const { projects, addToast } = useProject();
  const [reportPeriod, setReportPeriod] = useState("Sep'26");

  const [rows, setRows] = useState(() => {
    try {
      const saved = localStorage.getItem('axa_xcom_rows_v1');
      return saved ? JSON.parse(saved) : INITIAL_XCOM_ROWS;
    } catch {
      return INITIAL_XCOM_ROWS;
    }
  });

  const [concerns, setConcerns] = useState(() => {
    try {
      const saved = localStorage.getItem('axa_xcom_concerns_v1');
      return saved ? JSON.parse(saved) : INITIAL_CONCERNS;
    } catch {
      return INITIAL_CONCERNS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('axa_xcom_rows_v1', JSON.stringify(rows));
    } catch {
      // Ignore storage failures
    }
  }, [rows]);

  useEffect(() => {
    try {
      localStorage.setItem('axa_xcom_concerns_v1', JSON.stringify(concerns));
    } catch {
      // Ignore storage failures
    }
  }, [concerns]);

  const ukiRows = useMemo(() => rows.filter((r) => r.region === 'UKI'), [rows]);
  const nonUkiRows = useMemo(() => rows.filter((r) => r.region === 'Non UKI'), [rows]);

  const ukiTotals = useMemo(() => sumRows(ukiRows), [ukiRows]);
  const nonUkiTotals = useMemo(() => sumRows(nonUkiRows), [nonUkiRows]);
  const grandTotals = useMemo(() => sumRows(rows), [rows]);

  const ukiConfidence = ukiTotals.hypercareExit + ukiTotals.q4;
  const nonUkiConfidence = nonUkiTotals.hypercareExit + nonUkiTotals.q4;
  const grandConfidence = grandTotals.hypercareExit + grandTotals.q4;

  const handleCellChange = (id, field, rawValue) => {
    const val = rawValue === '' ? 0 : Math.max(0, Number(rawValue) || 0);
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  };

  const handleSyncFromProjects = () => {
    setRows((prev) =>
      prev.map((r) => {
        const matchingInflight = projects.filter((p) => {
          if (p.status === 'Closed') return false;
          const partnerLower = (p.partner || '').toLowerCase();
          const rowNameLower = r.name.toLowerCase();
          return (
            partnerLower === rowNameLower ||
            rowNameLower.includes(partnerLower) ||
            (r.id === 'nuki-ahi' && partnerLower.includes('health international'))
          );
        });
        if (matchingInflight.length === 0) return r;
        const liveFte = matchingInflight.reduce((s, p) => s + (Number(p.inflightFte ?? p.totalFte) || 0), 0);
        return { ...r, inDelivery: Number(liveFte.toFixed(1)) };
      })
    );
    addToast('Synced "In Delivery" FTE from live In Flight projects.', 'success');
  };

  const handleResetBaseline = () => {
    setRows(INITIAL_XCOM_ROWS);
    setConcerns(INITIAL_CONCERNS);
    addToast('XCOM report reset to baseline FTE figures.', 'info');
  };

  const handleExportCsv = () => {
    const headers = [
      'Region',
      'UKI LOB / Non UKI Partner',
      'Target',
      'In Delivery',
      'Backlog',
      'Hypercare Exit',
      'Q1',
      'Q2',
      'Q3',
      'Q4',
      'Target Confidence'
    ];
    const lines = [headers.join(',')];
    rows.forEach((r) => {
      const conf = (Number(r.hypercareExit) || 0) + (Number(r.q4) || 0);
      lines.push(
        [
          `"${r.region}"`,
          `"${r.name}"`,
          r.target,
          r.inDelivery,
          r.backlog,
          r.hypercareExit,
          r.q1,
          r.q2,
          r.q3,
          r.q4,
          conf
        ].join(',')
      );
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ExCom_IA_Monthly_Report_${reportPeriod.replace("'", '')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported XCOM Report CSV.', 'success');
  };

  const renderEditableCell = (row, field) => (
    <td className="border border-slate-500 p-0 text-center bg-white">
      <input
        type="number"
        step="0.5"
        min="0"
        value={row[field] === 0 ? '' : row[field]}
        placeholder="-"
        onChange={(e) => handleCellChange(row.id, field, e.target.value)}
        className="w-full py-1.5 px-1 text-center text-xs font-semibold text-slate-900 bg-transparent focus:bg-blue-50 focus:outline-none placeholder:text-slate-400"
      />
    </td>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 space-y-6">
      {/* Top Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 mb-1">
            <Link to="/" className="hover:text-[#00008f] inline-flex items-center">
              <ArrowLeft className="w-3.5 h-3.5 mr-1" />
              Back to Launch Page
            </Link>
            <span>•</span>
            <span>Ex-Com Industrial Automation Monthly Report</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 flex items-center space-x-2">
            <FileSpreadsheet className="w-6 h-6 text-[#00008f]" />
            <span>XCOM Report</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value)}
            className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-bold text-slate-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00008f]"
          >
            <option value="Sep'26">Sep&apos;26</option>
            <option value="Oct'26">Oct&apos;26</option>
            <option value="Nov'26">Nov&apos;26</option>
            <option value="Dec'26">Dec&apos;26</option>
          </select>

          <button
            type="button"
            onClick={handleSyncFromProjects}
            className="bg-blue-50 hover:bg-blue-100 text-[#00008f] border border-blue-200 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Live In Delivery</span>
          </button>

          <button
            type="button"
            onClick={handleResetBaseline}
            className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="bg-[#00008f] hover:bg-[#000070] text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-sm transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print PDF</span>
          </button>
        </div>
      </div>

      {/* Main Executive Slide Card matching the uploaded PDF screenshot */}
      <div className="bg-white rounded-xl border border-slate-300 shadow-md p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-normal text-[#005a8d] tracking-tight">
            IA - GBS delivery position at end of {reportPeriod}. Offshore target for AGBS for 2026 stands at{' '}
            {formatFte(grandTotals.target, true)}FTE
          </h2>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#003b64]">
              AGBS Offshore Delivery Status {reportPeriod}:
            </p>
            <p className="text-[11px] italic text-slate-600 mt-0.5">All figures are in FTE&apos;s</p>
          </div>
        </div>

        {/* Exact Ex-Com Status Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              {/* Top Super-Header for Planned Hypercare Exit Quarter */}
              <tr>
                <th className="w-8 bg-transparent"></th>
                <th colSpan="5" className="bg-transparent"></th>
                <th
                  colSpan="4"
                  className="bg-[#1b3644] text-white font-bold py-1.5 px-2 text-center border border-slate-400"
                >
                  Planned Hypercare Exit Quarter
                </th>
                <th className="bg-transparent"></th>
              </tr>

              {/* Column Headers */}
              <tr className="bg-[#1b3644] text-white font-bold">
                <th className="w-8 bg-transparent border-0"></th>
                <th className="py-2.5 px-3 text-center border border-slate-400 min-w-[230px]">
                  UKI LOB/Non UKI Partner
                </th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-20">Target</th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-24">In Delivery</th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-20">Backlog</th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-24 leading-tight">
                  Hypercare Exit
                </th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-16">Q1</th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-16">Q2</th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-16">Q3</th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-16">Q4</th>
                <th className="py-2.5 px-2 text-center border border-slate-400 w-28 leading-tight">
                  Target Confidence
                </th>
              </tr>
            </thead>

            <tbody>
              {/* UKI Rows */}
              {ukiRows.map((row, idx) => {
                const confidence = (Number(row.hypercareExit) || 0) + (Number(row.q4) || 0);
                const ragCls = getRagClass(confidence, row.target);

                return (
                  <tr key={row.id}>
                    {idx === 0 && (
                      <td
                        rowSpan={ukiRows.length}
                        className="border border-slate-500 bg-slate-100 text-slate-900 font-bold text-center align-middle p-1"
                      >
                        <div className="[writing-mode:vertical-rl] rotate-180 mx-auto text-[11px] tracking-wide">
                          UKI
                        </div>
                      </td>
                    )}
                    <td className="border border-slate-500 bg-[#0d6f9e] text-white font-semibold py-1.5 px-3 text-center">
                      {row.name}
                    </td>
                    <td className="border border-slate-500 p-0 text-center bg-[#0d6f9e] text-white">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={row.target}
                        onChange={(e) => handleCellChange(row.id, 'target', e.target.value)}
                        className="w-full py-1.5 px-1 text-center text-xs font-bold text-white bg-transparent focus:bg-[#09557a] focus:outline-none"
                      />
                    </td>
                    {renderEditableCell(row, 'inDelivery')}
                    {renderEditableCell(row, 'backlog')}
                    {renderEditableCell(row, 'hypercareExit')}
                    {renderEditableCell(row, 'q1')}
                    {renderEditableCell(row, 'q2')}
                    {renderEditableCell(row, 'q3')}
                    {renderEditableCell(row, 'q4')}
                    <td className={`border border-slate-500 py-1.5 px-2 text-center font-bold ${ragCls}`}>
                      {formatFte(confidence, true)}
                    </td>
                  </tr>
                );
              })}

              {/* Total UKI Row */}
              <tr className="bg-[#1b3644] text-white font-bold">
                <td className="bg-transparent border-0"></td>
                <td className="border border-slate-500 py-1.5 px-3 text-right">Total UKI</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.target, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.inDelivery, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.backlog, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.hypercareExit, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.q1, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.q2, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.q3, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiTotals.q4, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(ukiConfidence, true)}</td>
              </tr>

              {/* Non UKI Rows */}
              {nonUkiRows.map((row, idx) => {
                const confidence = (Number(row.hypercareExit) || 0) + (Number(row.q4) || 0);
                const ragCls = getRagClass(confidence, row.target);

                return (
                  <tr key={row.id}>
                    {idx === 0 && (
                      <td
                        rowSpan={nonUkiRows.length}
                        className="border border-slate-500 bg-slate-100 text-slate-900 font-bold text-center align-middle p-1"
                      >
                        <div className="[writing-mode:vertical-rl] rotate-180 mx-auto text-[11px] tracking-wide whitespace-nowrap">
                          Non UKI
                        </div>
                      </td>
                    )}
                    <td className="border border-slate-500 bg-[#0d6f9e] text-white font-semibold py-1.5 px-3 text-center">
                      {row.name}
                    </td>
                    <td className="border border-slate-500 p-0 text-center bg-[#0d6f9e] text-white">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        value={row.target}
                        onChange={(e) => handleCellChange(row.id, 'target', e.target.value)}
                        className="w-full py-1.5 px-1 text-center text-xs font-bold text-white bg-transparent focus:bg-[#09557a] focus:outline-none"
                      />
                    </td>
                    {renderEditableCell(row, 'inDelivery')}
                    {renderEditableCell(row, 'backlog')}
                    {renderEditableCell(row, 'hypercareExit')}
                    {renderEditableCell(row, 'q1')}
                    {renderEditableCell(row, 'q2')}
                    {renderEditableCell(row, 'q3')}
                    {renderEditableCell(row, 'q4')}
                    <td className={`border border-slate-500 py-1.5 px-2 text-center font-bold ${ragCls}`}>
                      {formatFte(confidence, true)}
                    </td>
                  </tr>
                );
              })}

              {/* Total Non UKI Row */}
              <tr className="bg-[#1b3644] text-white font-bold">
                <td className="bg-transparent border-0"></td>
                <td className="border border-slate-500 py-1.5 px-3 text-right">Total Non UKI</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.target, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.inDelivery, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.backlog, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.hypercareExit, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.q1, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.q2, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.q3, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiTotals.q4, true)}</td>
                <td className="border border-slate-500 py-1.5 px-2 text-center">{formatFte(nonUkiConfidence, true)}</td>
              </tr>

              {/* Grand Total Row */}
              <tr className="bg-[#0f2430] text-white font-extrabold">
                <td className="bg-transparent border-0"></td>
                <td className="border border-slate-500 py-2 px-3 text-right">Grand Total</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.target, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.inDelivery, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.backlog, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.hypercareExit, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.q1, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.q2, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.q3, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandTotals.q4, true)}</td>
                <td className="border border-slate-500 py-2 px-2 text-center">{formatFte(grandConfidence, true)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Definitions */}
        <div className="text-[11px] text-slate-700 leading-relaxed pt-2">
          <p className="font-bold underline mb-1">Definitions:-</p>
          <p>
            <strong>Target</strong> - FTE target agreed with the respective Partner;{' '}
            <strong>In Delivery</strong> - Total FTE worth of work currently under execution/in flight;{' '}
            <strong>Backlog</strong> - Total FTE worth of use cases which have been discovered/analyzed and awaiting prioritization for execution;{' '}
            <strong>Hypercare Exit</strong> - Total FTE which are signed off and moved to BAU
          </p>
        </div>

        {/* RAG Against Target Legends */}
        <div className="pt-2">
          <p className="text-[11px] font-bold underline text-slate-800 mb-2">RAG against target legends</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-[11px] font-semibold text-slate-800">
            <div className="flex items-center space-x-2.5">
              <span className="w-16 h-5 bg-[#8bc34a] inline-block flex-shrink-0 border border-slate-300" />
              <span>Confidence greater than 80% versus Target</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <span className="w-16 h-5 bg-[#facc15] inline-block flex-shrink-0 border border-slate-300" />
              <span>Confidence between 60% and 80% versus Target</span>
            </div>
            <div className="flex items-center space-x-2.5">
              <span className="w-16 h-5 bg-[#dc2626] inline-block flex-shrink-0 border border-slate-300" />
              <span>Confidence less than 60% versus Target</span>
            </div>
          </div>
          <p className="text-center text-[10px] text-slate-400 mt-4">Internal</p>
        </div>
      </div>

      {/* Second Slide Card: Major concerns, blockers and dependencies */}
      <div className="bg-white rounded-xl border border-slate-300 shadow-md p-6 sm:p-8 space-y-4">
        <h3 className="text-lg sm:text-xl font-normal text-[#005a8d] flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-[#005a8d] print:hidden" />
          <span>IA - GBS delivery: Major concerns, blockers and dependencies.</span>
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold underline text-slate-800 mb-1.5">
              UKI Automation:-
            </label>
            <textarea
              rows={3}
              value={concerns.uki}
              onChange={(e) => setConcerns((prev) => ({ ...prev, uki: e.target.value }))}
              className="w-full bg-slate-50/60 border border-slate-300 rounded-lg p-3 text-xs text-slate-800 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00008f]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold underline text-slate-800 mb-1.5">
              Non UKI Automation:-
            </label>
            <textarea
              rows={2}
              value={concerns.nonUki}
              onChange={(e) => setConcerns((prev) => ({ ...prev, nonUki: e.target.value }))}
              className="w-full bg-slate-50/60 border border-slate-300 rounded-lg p-3 text-xs text-slate-800 leading-relaxed focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#00008f]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

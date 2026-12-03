import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { FileCheck, Link2, ExternalLink, CheckCircle2, Clock } from 'lucide-react';

export default function ProjectArtifactsTab() {
  const { formData, updateArtifactItem } = useProject();
  const artifacts = formData.projectArtifacts || [];

  const linkedCount = artifacts.filter((a) => a.url && a.url.trim().length > 0).length;

  return (
    <div className="space-y-6">
      {/* SECTION HEADER */}
      <div className="bg-[#6b3074] text-white px-5 py-2.5 rounded font-bold text-sm tracking-wide shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <FileCheck className="w-4 h-4" />
          <span>Project Artifacts &amp; Governance Links</span>
        </div>
        <span className="text-xs font-normal text-purple-200">
          URL-Only Repository • {linkedCount} / {artifacts.length} URLs Linked
        </span>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Mandatory Governance Artifacts (URL References Only)
            </h4>
            <p className="text-xs text-slate-500">
              Paste SharePoint, Confluence, or repository URLs for each governance artifact. Document file uploads are disabled.
            </p>
          </div>
          <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start sm:self-auto">
            {linkedCount} of {artifacts.length} Linked
          </span>
        </div>

        <div className="divide-y divide-slate-200">
          {artifacts.map((doc, idx) => {
            const hasUrl = Boolean(doc.url && doc.url.trim());

            return (
              <div
                key={doc.id}
                className="p-4 sm:px-6 hover:bg-slate-50/70 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-center space-x-3 min-w-[260px]">
                  <span className="w-6 h-6 rounded-full bg-purple-100 text-[#6b3074] text-xs font-bold flex items-center justify-center flex-shrink-0">
                    {idx + 1}
                  </span>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">{doc.name}</h5>
                    {doc.updatedDate && hasUrl ? (
                      <p className="text-[11px] text-slate-400">
                        Updated by {doc.updatedBy || 'Delivery Lead'} on {doc.updatedDate}
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-400">No URL recorded yet</p>
                    )}
                  </div>
                </div>

                <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-2">
                  <div className="flex-1 flex">
                    <span className="inline-flex items-center px-2.5 bg-slate-100 border border-r-0 border-slate-300 rounded-l text-slate-500">
                      <Link2 className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="url"
                      value={doc.url || ''}
                      onChange={(e) => updateArtifactItem(doc.id, 'url', e.target.value)}
                      placeholder={`Enter ${doc.name} SharePoint / document URL...`}
                      className="flex-1 bg-white border border-slate-300 px-3 py-1.5 text-xs font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#00008f]"
                    />
                    <a
                      href={hasUrl ? doc.url : undefined}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        if (!hasUrl) e.preventDefault();
                      }}
                      className={`inline-flex items-center px-3 py-1.5 border border-l-0 border-slate-300 rounded-r text-xs font-semibold transition-colors ${
                        hasUrl
                          ? 'bg-blue-50 hover:bg-blue-100 text-[#00008f]'
                          : 'bg-slate-100 text-slate-300 cursor-not-allowed'
                      }`}
                      title={hasUrl ? 'Open URL' : 'Enter a URL first'}
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="w-28 flex justify-end">
                    {hasUrl ? (
                      <span className="inline-flex items-center text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        URL Stored
                      </span>
                    ) : (
                      <span className="inline-flex items-center text-[10px] font-bold text-amber-700 bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                        <Clock className="w-3 h-3 mr-1" />
                        Pending URL
                      </span>
                    )}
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

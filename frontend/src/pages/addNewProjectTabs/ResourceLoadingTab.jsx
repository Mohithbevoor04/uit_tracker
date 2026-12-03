import React from 'react';
import { useProject } from '../../context/ProjectContext';
import { Users, ShieldCheck } from 'lucide-react';
import MemberSelect from '../../components/MemberSelect';

export default function ResourceLoadingTab() {
  const { formData, updateResourceLoading } = useProject();
  const res = formData.resourceLoading;

  const dropdownClass =
    'w-full bg-[#f8fafc] border border-slate-300 rounded px-3 py-2 text-sm text-slate-800 font-medium focus:ring-2 focus:ring-[#00008f] focus:outline-none';
  const specDropdownClass =
    'flex-1 bg-white border border-slate-300 rounded-r sm:rounded-l-none px-3 py-1.5 text-sm text-slate-800 font-medium focus:ring-1 focus:ring-[#00008f] focus:outline-none';

  return (
    <div className="space-y-8">
      {/* SECTION 1: Resource Loading */}
      <div>
        <div className="bg-[#6b3074] text-white px-5 py-2.5 rounded font-bold text-sm tracking-wide shadow-sm flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Users className="w-4 h-4" />
            <span>Resource Loading</span>
          </div>
          <span className="text-xs font-normal text-purple-200">
            Select Assigned Team Members from Directory
          </span>
        </div>

        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* COLUMN 1 */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold text-[#00008f] uppercase tracking-wider pb-2 border-b border-slate-200">
                Management &amp; Analysis
              </h4>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tribe Lead
                </label>
                <MemberSelect
                  value={res.tribeLead}
                  onChange={(val) => updateResourceLoading('tribeLead', val)}
                  placeholder="-- Select Tribe Lead --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Project Manager
                </label>
                <MemberSelect
                  value={res.projectManager}
                  onChange={(val) => updateResourceLoading('projectManager', val)}
                  placeholder="-- Select Project Manager --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Business Analyst
                </label>
                <MemberSelect
                  value={res.businessAnalyst}
                  onChange={(val) => updateResourceLoading('businessAnalyst', val)}
                  placeholder="-- Select Business Analyst --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tech Lead
                </label>
                <MemberSelect
                  value={res.techLead}
                  onChange={(val) => updateResourceLoading('techLead', val)}
                  placeholder="-- Select Tech Lead --"
                  className={dropdownClass}
                />
              </div>
            </div>

            {/* COLUMN 2 */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold text-[#00008f] uppercase tracking-wider pb-2 border-b border-slate-200">
                Architecture &amp; Development
              </h4>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  IA Solution Architect
                </label>
                <MemberSelect
                  value={res.iaSolutionArchitect}
                  onChange={(val) => updateResourceLoading('iaSolutionArchitect', val)}
                  placeholder="-- Select IA Solution Architect --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  AI Solution Architect
                </label>
                <MemberSelect
                  value={res.aiSolutionArchitect}
                  onChange={(val) => updateResourceLoading('aiSolutionArchitect', val)}
                  placeholder="-- Select AI Solution Architect --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  IA Developer 1
                </label>
                <MemberSelect
                  value={res.iaDeveloper1}
                  onChange={(val) => updateResourceLoading('iaDeveloper1', val)}
                  placeholder="-- Select IA Developer 1 --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  IA Developer 2
                </label>
                <MemberSelect
                  value={res.iaDeveloper2}
                  onChange={(val) => updateResourceLoading('iaDeveloper2', val)}
                  placeholder="-- Select IA Developer 2 --"
                  className={dropdownClass}
                />
              </div>
            </div>

            {/* COLUMN 3 */}
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold text-[#00008f] uppercase tracking-wider pb-2 border-b border-slate-200">
                Data Science &amp; QA Testing
              </h4>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  AI Data Scientist 1
                </label>
                <MemberSelect
                  value={res.aiDataScientist1}
                  onChange={(val) => updateResourceLoading('aiDataScientist1', val)}
                  placeholder="-- Select AI Data Scientist 1 --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  AI Data Scientist 2
                </label>
                <MemberSelect
                  value={res.aiDataScientist2}
                  onChange={(val) => updateResourceLoading('aiDataScientist2', val)}
                  placeholder="-- Select AI Data Scientist 2 --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tester 1
                </label>
                <MemberSelect
                  value={res.tester1}
                  onChange={(val) => updateResourceLoading('tester1', val)}
                  placeholder="-- Select Tester 1 --"
                  className={dropdownClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Tester 2
                </label>
                <MemberSelect
                  value={res.tester2}
                  onChange={(val) => updateResourceLoading('tester2', val)}
                  placeholder="-- Select Tester 2 --"
                  className={dropdownClass}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: Project Specs */}
      <div>
        <div className="bg-[#8b95a5] text-white px-5 py-2.5 rounded font-bold text-sm tracking-wide shadow-sm flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4" />
            <span>Project Specs</span>
          </div>
          <span className="text-xs font-normal text-slate-100">
            Governance, SteerCo &amp; Sign-off Authorities
          </span>
        </div>

        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
            {/* PS&C */}
            <div className="flex flex-col sm:flex-row sm:items-center">
              <label className="w-44 text-xs font-bold text-slate-700 bg-blue-100/70 border border-blue-200 px-3 py-2 rounded-l sm:rounded-r-none">
                PS&amp;C
              </label>
              <input
                type="text"
                value={res.psAndC}
                onChange={(e) => updateResourceLoading('psAndC', e.target.value)}
                placeholder="e.g. AXA Commercial Operations"
                className="flex-1 bg-white border border-slate-300 rounded-r sm:rounded-l-none px-3 py-1.5 text-sm text-slate-800 font-medium focus:ring-1 focus:ring-[#00008f]"
              />
            </div>

            {/* Transformation Lead */}
            <div className="flex flex-col sm:flex-row sm:items-center">
              <label className="w-44 text-xs font-bold text-slate-700 bg-blue-100/70 border border-blue-200 px-3 py-2 rounded-l sm:rounded-r-none">
                Transformation Lead
              </label>
              <MemberSelect
                value={res.transformationLead}
                onChange={(val) => updateResourceLoading('transformationLead', val)}
                placeholder="-- Select Transformation Lead --"
                className={specDropdownClass}
              />
            </div>

            {/* Partner PM */}
            <div className="flex flex-col sm:flex-row sm:items-center">
              <label className="w-44 text-xs font-bold text-slate-700 bg-blue-100/70 border border-blue-200 px-3 py-2 rounded-l sm:rounded-r-none">
                Partner PM
              </label>
              <MemberSelect
                value={res.partnerPM}
                onChange={(val) => updateResourceLoading('partnerPM', val)}
                placeholder="-- Select Partner PM --"
                className={specDropdownClass}
              />
            </div>

            {/* Business */}
            <div className="flex flex-col sm:flex-row sm:items-center">
              <label className="w-44 text-xs font-bold text-slate-700 bg-blue-100/70 border border-blue-200 px-3 py-2 rounded-l sm:rounded-r-none">
                Business
              </label>
              <input
                type="text"
                value={res.business}
                onChange={(e) => updateResourceLoading('business', e.target.value)}
                placeholder="e.g. CFS, IOS, Internal"
                className="flex-1 bg-white border border-slate-300 rounded-r sm:rounded-l-none px-3 py-1.5 text-sm text-slate-800 font-medium focus:ring-1 focus:ring-[#00008f]"
              />
            </div>

            {/* SOW Sign Authority */}
            <div className="flex flex-col sm:flex-row sm:items-center md:col-span-2">
              <label className="w-44 text-xs font-bold text-slate-700 bg-blue-100/70 border border-blue-200 px-3 py-2 rounded-l sm:rounded-r-none">
                SOW Sign Authority
              </label>
              <input
                type="text"
                value={res.sowSignAuthority}
                onChange={(e) => updateResourceLoading('sowSignAuthority', e.target.value)}
                placeholder="e.g. VP Global Technology Delivery"
                className="flex-1 bg-white border border-slate-300 rounded-r sm:rounded-l-none px-3 py-1.5 text-sm text-slate-800 font-medium focus:ring-1 focus:ring-[#00008f]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

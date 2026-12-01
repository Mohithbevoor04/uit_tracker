import React, { useState } from 'react';
import { ShieldCheck, Briefcase, Clock, ArrowRight, UserCheck, Building2 } from 'lucide-react';
import { useProject } from '../context/ProjectContext';

export default function LoginPage() {
  const { loginAs } = useProject();
  const [selectedRole, setSelectedRole] = useState('delivery_lead');
  const [name, setName] = useState('Sophie Keller');
  const [email, setEmail] = useState('sophie.keller@axa.com');

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    if (role === 'delivery_lead') {
      setName('Sophie Keller');
      setEmail('sophie.keller@axa.com');
    } else {
      setName('Lucas Muller');
      setEmail('lucas.muller@axa.com');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    loginAs({
      role: selectedRole,
      name: name.trim() || (selectedRole === 'delivery_lead' ? 'Sophie Keller' : 'Lucas Muller'),
      email: email.trim()
    });
  };

  return (
    <div className="min-h-screen bg-[#f1f4f9] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl w-full mx-auto">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center space-x-2 bg-[#00008f] text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase mb-4 shadow">
            <Building2 className="w-3.5 h-3.5" />
            <span>AXA Global Business Services</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Project Management & Timesheet Portal
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Select your company role to access the Delivery Governance Hub or Employee Timesheet workspace.
          </p>
        </div>

        {/* Role Selector + Login Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-[#6b3074] to-[#00008f] px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
              <span className="font-bold text-sm tracking-wide">Role-Based Workspace Sign In</span>
            </div>
            <span className="text-xs text-purple-200">SSO Simulation • Production 2.4</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {/* Two Role Cards */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
                Choose Your Role
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => handleSelectRole('delivery_lead')}
                  className={`text-left p-5 rounded-xl border-2 transition-all ${
                    selectedRole === 'delivery_lead'
                      ? 'border-[#00008f] bg-blue-50/70 ring-2 ring-blue-200'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2.5 rounded-lg bg-[#00008f] text-white">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    {selectedRole === 'delivery_lead' && (
                      <span className="text-[11px] font-bold bg-[#00008f] text-white px-2.5 py-0.5 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Delivery Lead</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Access regional portfolio dashboard (UKI & Non-UKI), Project Definitions, Costing, Schedules, Artifacts & Extensions.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectRole('employee')}
                  className={`text-left p-5 rounded-xl border-2 transition-all ${
                    selectedRole === 'employee'
                      ? 'border-[#6b3074] bg-purple-50/70 ring-2 ring-purple-200'
                      : 'border-slate-200 bg-slate-50/50 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="p-2.5 rounded-lg bg-[#6b3074] text-white">
                      <Clock className="w-5 h-5" />
                    </div>
                    {selectedRole === 'employee' && (
                      <span className="text-[11px] font-bold bg-[#6b3074] text-white px-2.5 py-0.5 rounded-full">
                        Selected
                      </span>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Company Member (Employee)</h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    Open the Employee Timesheet workspace to log daily project hours, task details, work categories, and submit effort logs.
                  </p>
                </button>
              </div>
            </div>

            {/* Name & Email inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Corporate Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  Signing in as{' '}
                  <strong className="text-slate-800">
                    {selectedRole === 'delivery_lead' ? 'Delivery Lead' : 'Employee (Timesheet User)'}
                  </strong>
                </span>
              </div>

              <button
                type="submit"
                className={`px-6 py-3 rounded-lg text-white font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 ${
                  selectedRole === 'delivery_lead'
                    ? 'bg-[#00008f] hover:bg-[#000070]'
                    : 'bg-[#6b3074] hover:bg-[#582660]'
                }`}
              >
                <span>Enter Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

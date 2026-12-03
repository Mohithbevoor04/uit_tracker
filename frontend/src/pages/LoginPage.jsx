import React, { useState, useMemo } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight, Building2, AlertCircle, KeyRound, Search } from 'lucide-react';
import { useProject, MOCK_USERS_DB } from '../context/ProjectContext';

export default function LoginPage() {
  const { authenticateUser, users } = useProject();
  const [identifier, setIdentifier] = useState('admin@axa.com');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState('');
  const [dirSearch, setDirSearch] = useState('');

  const directoryUsers = users && users.length > 0 ? users : MOCK_USERS_DB;

  const filteredDirectory = useMemo(() => {
    const q = dirSearch.trim().toLowerCase();
    if (!q) return directoryUsers;
    return directoryUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.employeeId && u.employeeId.toLowerCase().includes(q)) ||
        u.roleLabel.toLowerCase().includes(q)
    );
  }, [directoryUsers, dirSearch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = await authenticateUser(identifier, password);
    if (!res.ok) {
      setErrorMsg(res.error);
    }
  };

  const handleAutofill = (user) => {
    setIdentifier(user.email);
    setPassword('password123');
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#f1f4f9] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full mx-auto">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center space-x-2 bg-[#00008f] text-white px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase mb-3 shadow">
            <Building2 className="w-3.5 h-3.5" />
            <span>AXA Global Business Services</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            AXA Delivery &amp; Time Portal
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-600">
            Sign in with your Corporate Email or Employee ID. Workspace access is assigned from your PostgreSQL profile.
          </p>
        </div>

        {/* Single Unified Login Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-[#6b3074] to-[#00008f] px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
              <span className="font-bold text-sm tracking-wide">Corporate Sign In</span>
            </div>
            <span className="text-[11px] text-purple-200">{directoryUsers.length} Active Accounts</span>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {errorMsg && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-lg px-3.5 py-2.5 text-xs font-medium flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Email or Employee ID
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. admin@axa.com or 24089 or X5164"
                  className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full bg-white border border-slate-300 rounded-lg pl-9 pr-3 py-2.5 text-sm text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#00008f]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#00008f] hover:bg-[#000070] text-white font-bold py-2.5 px-4 rounded-lg shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-2 text-sm"
            >
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Searchable Directory Quick-Fill (1 Delivery Lead + 33 Team Members) */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center">
                <KeyRound className="w-3.5 h-3.5 mr-1 text-[#6b3074]" />
                Team Directory ({directoryUsers.length} Accounts)
              </span>
              <span className="text-[10px] font-mono text-slate-400">Pass: password123</span>
            </div>

            <div className="relative mb-2.5">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={dirSearch}
                onChange={(e) => setDirSearch(e.target.value)}
                placeholder="Search by Name, Employee ID (e.g. 24089, X5164), or Role..."
                className="w-full bg-white border border-slate-200 rounded-md pl-8 pr-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#00008f]"
              />
            </div>

            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {filteredDirectory.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleAutofill(u)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-all flex items-center justify-between ${
                    identifier.toLowerCase() === u.email.toLowerCase() ||
                    (u.employeeId && identifier.toLowerCase() === u.employeeId.toLowerCase())
                      ? 'bg-blue-50 border-blue-300 text-[#00008f]'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div className="min-w-0 pr-2">
                    <div className="font-bold truncate">
                      {u.name}{' '}
                      <span className="font-mono text-[10px] text-slate-400">({u.employeeId})</span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 truncate">{u.email}</div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${
                      u.role === 'delivery_lead'
                        ? 'bg-purple-100 text-[#6b3074] border-purple-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {u.role === 'delivery_lead' ? 'Admin / Delivery Lead' : u.roleLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

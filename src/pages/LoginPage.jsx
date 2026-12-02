import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight, Building2, AlertCircle, KeyRound } from 'lucide-react';
import { useProject, MOCK_USERS_DB } from '../context/ProjectContext';

export default function LoginPage() {
  const { authenticateUser } = useProject();
  const [email, setEmail] = useState('sophie.keller@axa.com');
  const [password, setPassword] = useState('password123');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMsg('');
    const res = authenticateUser(email, password);
    if (!res.ok) {
      setErrorMsg(res.error);
    }
  };

  const handleAutofill = (user) => {
    setEmail(user.email);
    setPassword(user.password);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#f1f4f9] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full mx-auto">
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
            Sign in with your corporate credentials. Workspace access is assigned automatically from your user profile.
          </p>
        </div>

        {/* Single Unified Login Card */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="bg-gradient-to-r from-[#6b3074] to-[#00008f] px-6 py-4 text-white flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-emerald-300" />
              <span className="font-bold text-sm tracking-wide">Corporate Sign In</span>
            </div>
            <span className="text-[11px] text-purple-200">Production 2.4</span>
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
                Corporate Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@axa.com"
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

          {/* Mock Database Directory Reference for Demo Testing */}
          <div className="bg-slate-50 border-t border-slate-200 px-6 py-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider flex items-center">
                <KeyRound className="w-3.5 h-3.5 mr-1 text-[#6b3074]" />
                Directory Accounts (Click to Autofill)
              </span>
              <span className="text-[10px] font-mono text-slate-400">Pass: password123</span>
            </div>

            <div className="space-y-1.5">
              {MOCK_USERS_DB.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleAutofill(u)}
                  className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-all flex items-center justify-between ${
                    email.toLowerCase() === u.email.toLowerCase()
                      ? 'bg-blue-50 border-blue-300 text-[#00008f]'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="font-bold">{u.name}</div>
                    <div className="text-[11px] font-mono text-slate-500">{u.email}</div>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      u.role === 'delivery_lead'
                        ? 'bg-purple-100 text-[#6b3074] border-purple-200'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}
                  >
                    {u.role === 'delivery_lead' ? 'Admin / Delivery Lead' : `Employee • ${u.roleLabel}`}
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

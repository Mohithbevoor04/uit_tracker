import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Search,
  Layers,
  ChevronRight,
  Home,
  PlusCircle,
  FileSpreadsheet,
  Clock,
  LogOut,
  BarChart3,
  Users
} from 'lucide-react';
import { useProject } from '../context/ProjectContext';

export default function Navbar() {
  const location = useLocation();
  const { projects, currentUser, logout } = useProject();

  const isDeliveryLead = currentUser?.role === 'delivery_lead';

  const getBreadcrumb = () => {
    if (!isDeliveryLead) {
      return location.pathname === '/analytics' ? 'Work Analytics & Graphs' : 'Monthly Timesheet';
    }
    switch (location.pathname) {
      case '/':
        return 'App Launch Page';
      case '/project-definition':
        return 'Project Definitions';
      case '/add-new-project':
        return 'Add New Project';
      case '/resource-utilization':
        return 'Resource Utilization & Forecast';
      case '/timesheet':
        return 'Admin Timesheet';
      case '/timesheet/analytics':
        return 'Timesheet Analytics';
      case '/xcom-report':
        return 'XCOM Report';
      default:
        return 'Project Management';
    }
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
      {/* Top corporate ribbon */}
      <div className="bg-[#00008f] text-white px-4 py-1.5 text-xs flex flex-wrap justify-between items-center tracking-wide font-medium gap-2">
        <div className="flex items-center space-x-3">
          <span className="font-black bg-white text-[#00008f] px-1.5 py-0.5 rounded text-[10px] tracking-widest">AXA</span>
          <span className="opacity-90">AXA Global Business Services | Industrial Automation &amp; Cognitive Delivery</span>
        </div>
        <div className="flex items-center space-x-3 opacity-95">
          <span>
            Hello, <strong>{currentUser?.name}</strong>
          </span>
          <span className="bg-white/15 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold">
            {isDeliveryLead ? 'Delivery Lead' : currentUser?.roleLabel || 'Employee'}
          </span>
          <span className="h-3 w-px bg-blue-300 opacity-50"></span>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center space-x-1 bg-white/10 hover:bg-rose-500/80 px-2.5 py-0.5 rounded text-[11px] font-semibold transition-colors"
            title="Logout"
          >
            <LogOut className="w-3 h-3" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main app header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-10 h-10 rounded-lg bg-[#6b3074] flex items-center justify-center text-white shadow-md group-hover:bg-[#582660] transition-colors">
                {isDeliveryLead ? <FileSpreadsheet className="w-5 h-5" /> : <Clock className="w-5 h-5" />}
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-800 leading-tight">
                  {isDeliveryLead ? 'Project Management App' : 'Employee Timesheet Portal'}
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  {isDeliveryLead
                    ? 'Portfolio Planning, Costing & Resource Management'
                    : 'Monthly Project Time Tracking & Work Analytics'}
                </p>
              </div>
            </Link>

            {/* Breadcrumb path */}
            <div className="hidden md:flex items-center space-x-2 text-sm text-slate-500 pl-4 border-l border-slate-200">
              <Link to="/" className="hover:text-[#00008f] flex items-center">
                <Home className="w-3.5 h-3.5 mr-1" />
                Hub
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-xs">
                {getBreadcrumb()}
              </span>
            </div>
          </div>

          {/* Role-specific Navigation links */}
          {isDeliveryLead ? (
            <nav className="flex items-center space-x-1 sm:space-x-2">
              <Link
                to="/"
                className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                  location.pathname === '/'
                    ? 'bg-purple-100 text-[#6b3074] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Launch Page</span>
              </Link>

              <Link
                to="/resource-utilization"
                className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                  location.pathname === '/resource-utilization'
                    ? 'bg-purple-100 text-[#6b3074] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Users className="w-4 h-4" />
                <span className="hidden lg:inline">Utilization &amp; Forecast</span>
                <span className="lg:hidden">Utilization</span>
              </Link>

              <Link
                to="/timesheet"
                className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                  location.pathname.startsWith('/timesheet')
                    ? 'bg-blue-100 text-[#00008f] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Timesheet</span>
              </Link>

              <Link
                to="/project-definition"
                className={`px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors flex items-center space-x-1.5 ${
                  location.pathname === '/project-definition'
                    ? 'bg-blue-100 text-[#00008f] font-semibold'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Search className="w-4 h-4" />
                <span>Project Definition</span>
                <span className="bg-slate-200 text-slate-700 text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-1">
                  {projects.length}
                </span>
              </Link>

              <Link
                to="/add-new-project"
                className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-medium transition-all shadow-sm flex items-center space-x-1.5 ${
                  location.pathname === '/add-new-project'
                    ? 'bg-[#6b3074] text-white shadow-purple-200 shadow-md ring-2 ring-purple-300'
                    : 'bg-[#00008f] hover:bg-[#000070] text-white'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add New Project</span>
              </Link>
            </nav>
          ) : (
            <nav className="flex items-center space-x-2">
              <Link
                to="/"
                className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors flex items-center space-x-1.5 ${
                  location.pathname === '/'
                    ? 'bg-blue-100 text-[#00008f]'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Timesheet Entry</span>
              </Link>

              <Link
                to="/analytics"
                className={`px-3.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors flex items-center space-x-1.5 ${
                  location.pathname === '/analytics'
                    ? 'bg-purple-100 text-[#6b3074]'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Work Analytics (Graphs)</span>
              </Link>
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}

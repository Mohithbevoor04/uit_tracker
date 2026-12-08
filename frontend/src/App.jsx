import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProjectProvider, useProject } from './context/ProjectContext';
import Navbar from './components/Navbar';
import SubNavTabs from './components/SubNavTabs';
import ToastNotification from './components/ToastNotification';

// Pages
import LoginPage from './pages/LoginPage';
import AppLaunchPage from './pages/AppLaunchPage';
import ProjectDefinitionPage from './pages/ProjectDefinitionPage';
import AddNewProjectPage from './pages/AddNewProjectPage';
import ResourceUtilizationPage from './pages/ResourceUtilizationPage';
import TimesheetPage from './pages/TimesheetPage';
import XcomReportPage from './pages/XcomReportPage';

function AppRoutes() {
  const { currentUser } = useProject();

  if (!currentUser) {
    return (
      <>
        <ToastNotification />
        <LoginPage />
      </>
    );
  }

  const isDeliveryLead = currentUser.role === 'delivery_lead';

  return (
    <div className="min-h-screen bg-[#f1f4f9] text-slate-800 flex flex-col font-sans">
      <Navbar />
      <ToastNotification />

      <main className="flex-1">
        {isDeliveryLead ? (
          <Routes>
            <Route path="/" element={<AppLaunchPage />} />
            <Route path="/project-definition" element={<ProjectDefinitionPage />} />
            <Route path="/add-new-project" element={<AddNewProjectPage />} />
            <Route path="/resource-utilization" element={<ResourceUtilizationPage />} />
            <Route path="/timesheet" element={<TimesheetPage initialTab="grid" basePath="/timesheet" />} />
            <Route path="/timesheet/analytics" element={<TimesheetPage initialTab="analytics" basePath="/timesheet" />} />
            <Route path="/xcom-report" element={<XcomReportPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        ) : (
          <Routes>
            <Route path="/" element={<TimesheetPage initialTab="grid" />} />
            <Route path="/analytics" element={<TimesheetPage initialTab="analytics" />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>

      <SubNavTabs />
    </div>
  );
}

export default function App() {
  return (
    <ProjectProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ProjectProvider>
  );
}

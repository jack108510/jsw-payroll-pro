import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Schedules from './pages/Schedules';
import Timesheets from './pages/Timesheets';
import Payroll from './pages/Payroll';
import Leave from './pages/Leave';
import Overtime from './pages/Overtime';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Notifications from './components/Notifications';

const AppContent = () => {
  const { currentUser, isLoading } = useApp();
  const [currentPage, setCurrentPage] = useState('dashboard');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center" style={{ minHeight: '100vh' }}>
        <div className="text-center">
          <div className="animate-pulse" style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p>Loading JSW Payroll Pro...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'employees':
        return <Employees />;
      case 'schedules':
        return <Schedules />;
      case 'timesheets':
        return <Timesheets />;
      case 'payroll':
        return <Payroll />;
      case 'leave':
        return <Leave />;
      case 'overtime':
        return <Overtime />;
      case 'settings':
        return <Settings />;
      case 'audit':
        return <AuditLogs />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="main-content">
        <TopBar currentPage={currentPage} />
        {renderPage()}
      </main>
      <Notifications />
    </div>
  );
};

const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;

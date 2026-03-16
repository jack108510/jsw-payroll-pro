import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Users,
  Calendar,
  Clock,
  DollarSign,
  CalendarOff,
  History,
  Settings,
  FileText,
  LogOut
} from 'lucide-react';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'employees', label: 'Employees', icon: Users },
  { id: 'schedules', label: 'Schedule', icon: Calendar },
  { id: 'timesheets', label: 'Timesheets', icon: Clock },
  { id: 'payroll', label: 'Payroll', icon: DollarSign },
  { id: 'leave', label: 'Leave', icon: CalendarOff },
  { id: 'overtime', label: 'Overtime', icon: History },
];

const adminItems = [
  { id: 'audit', label: 'Audit Logs', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const Sidebar = ({ currentPage, setCurrentPage }) => {
  const { currentUser, logout } = useApp();

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="#4f46e5"/>
            <path d="M8 12h16M8 16h12M8 20h8" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            <circle cx="24" cy="20" r="4" fill="#10b981"/>
          </svg>
          <span>Payroll Pro</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section">
          <div className="nav-section-title">Main Menu</div>
          {navItems.map(item => (
            <div
              key={item.id}
              className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              <item.icon />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {isAdmin && (
          <div className="nav-section">
            <div className="nav-section-title">Administration</div>
            {adminItems.map(item => (
              <div
                key={item.id}
                className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
                onClick={() => setCurrentPage(item.id)}
              >
                <item.icon />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">
            {currentUser?.employee?.firstName?.[0]}{currentUser?.employee?.lastName?.[0]}
          </div>
          <div className="user-details">
            <div className="user-name">
              {currentUser?.employee?.firstName} {currentUser?.employee?.lastName}
            </div>
            <div className="user-role">{currentUser?.role?.toUpperCase()}</div>
          </div>
        </div>
        <button
          className="btn btn-ghost"
          style={{ width: '100%', marginTop: '8px', justifyContent: 'flex-start' }}
          onClick={logout}
        >
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;

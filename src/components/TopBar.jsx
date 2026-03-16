import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Bell, Menu } from 'lucide-react';

const pageTitles = {
  dashboard: 'Dashboard',
  employees: 'Employee Management',
  schedules: 'Schedule Management',
  timesheets: 'Time Tracking',
  payroll: 'Payroll Management',
  leave: 'Leave Management',
  overtime: 'Overtime Management',
  settings: 'Settings',
  audit: 'Audit Logs'
};

const TopBar = ({ currentPage }) => {
  const { currentUser, leaveRequests, overtimeRequests, timesheets } = useApp();
  const [searchTerm, setSearchTerm] = useState('');

  const pendingCount = 
    leaveRequests.filter(r => r.status === 'pending').length +
    overtimeRequests.filter(r => r.status === 'pending').length +
    timesheets.filter(t => t.status === 'pending').length;

  return (
    <header className="top-bar">
      <div>
        <h1 className="page-title">{pageTitles[currentPage]}</h1>
      </div>
      
      <div className="top-bar-actions">
        <div className="search-box">
          <Search />
          <input
            type="text"
            className="form-input"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '240px', paddingLeft: '40px' }}
          />
        </div>
        
        <button className="btn btn-ghost" style={{ position: 'relative' }}>
          <Bell size={20} />
          {pendingCount > 0 && (
            <span
              style={{
                position: 'absolute',
                top: '4px',
                right: '4px',
                width: '18px',
                height: '18px',
                background: 'var(--danger)',
                color: 'white',
                borderRadius: '50%',
                fontSize: '0.7rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '600'
              }}
            >
              {pendingCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

export default TopBar;

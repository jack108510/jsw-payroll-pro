import React from 'react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatDate, getFullName, getStatusBadgeClass } from '../utils/helpers';
import { Users, Calendar, Clock, DollarSign, AlertCircle, CheckCircle, CalendarOff, TrendingUp } from 'lucide-react';

const Dashboard = () => {
  const { 
    employees, 
    schedules, 
    timesheets, 
    leaveRequests, 
    overtimeRequests, 
    payrollRuns,
    currentUser 
  } = useApp();

  const today = new Date().toISOString().split('T')[0];

  // Calculate stats
  const activeEmployees = employees.filter(e => e.status === 'active').length;
  const todaySchedules = schedules.filter(s => s.scheduleDate === today && s.status === 'published');
  
  const pendingTimesheets = timesheets.filter(t => t.status === 'pending').length;
  const pendingLeaveRequests = leaveRequests.filter(r => r.status === 'pending').length;
  const pendingOvertimeRequests = overtimeRequests.filter(r => r.status === 'pending').length;
  
  const lastPayrollRun = payrollRuns.find(r => r.status === 'posted');
  const totalPayroll = lastPayrollRun?.totalNetPay || 0;

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  const stats = [
    {
      label: 'Active Employees',
      value: activeEmployees,
      icon: Users,
      color: 'primary',
      change: '+2 this month'
    },
    {
      label: "Today's Shifts",
      value: todaySchedules.length,
      icon: Calendar,
      color: 'success',
      change: 'All published'
    },
    {
      label: 'Pending Approvals',
      value: pendingTimesheets + pendingLeaveRequests + pendingOvertimeRequests,
      icon: AlertCircle,
      color: 'warning',
      change: isManager ? 'Requires attention' : 'None'
    },
    {
      label: 'Last Payroll',
      value: formatCurrency(totalPayroll),
      icon: DollarSign,
      color: 'primary',
      change: lastPayrollRun ? formatDate(lastPayrollRun.runDate) : 'N/A'
    }
  ];

  // Recent activity
  const recentTimesheets = timesheets
    .filter(t => t.status === 'approved')
    .slice(0, 5)
    .map(t => {
      const emp = employees.find(e => e.id === t.employeeId);
      return { ...t, employee: emp };
    });

  const upcomingShifts = schedules
    .filter(s => s.scheduleDate >= today && s.status === 'published')
    .slice(0, 5)
    .map(s => {
      const emp = employees.find(e => e.id === s.employeeId);
      return { ...s, employee: emp };
    });

  return (
    <div className="page-content">
      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={stat.label} className={`stat-card animate-fadeIn stagger-${index + 1}`}>
            <div className={`stat-icon ${stat.color}`}>
              <stat.icon />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
              <div className={`stat-change ${stat.change.includes('+') || stat.change.includes('All') ? 'positive' : ''}`}>
                {stat.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Today's Schedule */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Today's Schedule</h3>
            <span className="badge badge-success">{todaySchedules.length} shifts</span>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {todaySchedules.length > 0 ? (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Shift</th>
                      <th>Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {todaySchedules.map(schedule => {
                      const emp = employees.find(e => e.id === schedule.employeeId);
                      return (
                        <tr key={schedule.id}>
                          <td>
                            <div className="flex items-center gap-sm">
                              <div className="avatar avatar-sm">
                                {emp?.firstName?.[0]}{emp?.lastName?.[0]}
                              </div>
                              <span>{getFullName(emp)}</span>
                            </div>
                          </td>
                          <td>{schedule.startTime} - {schedule.endTime}</td>
                          <td>{schedule.scheduledHours}h</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '32px' }}>
                <Calendar size={32} />
                <p>No shifts scheduled for today</p>
              </div>
            )}
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Pending Approvals</h3>
            {isManager && (
              <span className="badge badge-warning">
                {pendingTimesheets + pendingLeaveRequests + pendingOvertimeRequests} pending
              </span>
            )}
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {isManager ? (
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>Employee</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {timesheets.filter(t => t.status === 'pending').slice(0, 3).map(t => {
                      const emp = employees.find(e => e.id === t.employeeId);
                      return (
                        <tr key={t.id}>
                          <td>Timesheet</td>
                          <td>{getFullName(emp)}</td>
                          <td><span className="badge badge-warning">Pending</span></td>
                        </tr>
                      );
                    })}
                    {leaveRequests.filter(r => r.status === 'pending').slice(0, 3).map(r => {
                      const emp = employees.find(e => e.id === r.employeeId);
                      return (
                        <tr key={r.id}>
                          <td>Leave</td>
                          <td>{getFullName(emp)}</td>
                          <td><span className="badge badge-warning">Pending</span></td>
                        </tr>
                      );
                    })}
                    {overtimeRequests.filter(o => o.status === 'pending').slice(0, 3).map(o => {
                      const emp = employees.find(e => e.id === o.employeeId);
                      return (
                        <tr key={o.id}>
                          <td>Overtime</td>
                          <td>{getFullName(emp)}</td>
                          <td><span className="badge badge-warning">Pending</span></td>
                        </tr>
                      );
                    })}
                    {pendingTimesheets + pendingLeaveRequests + pendingOvertimeRequests === 0 && (
                      <tr>
                        <td colSpan="3" style={{ textAlign: 'center', padding: '32px' }}>
                          <CheckCircle size={32} style={{ color: 'var(--success)', marginBottom: '8px' }} />
                          <p>All caught up!</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state" style={{ padding: '32px' }}>
                <CheckCircle size={32} />
                <p>No pending approvals</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      {isManager && (
        <div className="card" style={{ marginTop: '24px' }}>
          <div className="card-header">
            <h3 className="card-title">Quick Actions</h3>
          </div>
          <div className="card-body">
            <div className="flex gap-md" style={{ flexWrap: 'wrap' }}>
              <button className="btn btn-primary">
                <Users size={18} />
                Add Employee
              </button>
              <button className="btn btn-secondary">
                <Calendar size={18} />
                Create Schedule
              </button>
              <button className="btn btn-secondary">
                <Clock size={18} />
                Review Timesheets
              </button>
              <button className="btn btn-secondary">
                <DollarSign size={18} />
                Process Payroll
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

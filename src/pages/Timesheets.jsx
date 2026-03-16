import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, getFullName, getStatusBadgeClass, formatCurrency, calculateHours, calculateTimesheetHours, calculateOvertime, calculateRegularHours } from '../utils/helpers';
import { Clock, Play, Square, Check, X, Search, Download } from 'lucide-react';
import { format, parseISO, subDays, isToday } from 'date-fns';

const Timesheets = () => {
  const { employees, timesheets, addTimesheet, updateTimesheet, clockIn, clockOut, currentUser } = useApp();
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showApproveModal, setShowApproveModal] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  // Current user's employee ID
  const currentEmployeeId = currentUser?.employeeId;

  // Get today's timesheet if employee
  const todayTimesheet = currentEmployeeId ? 
    timesheets.find(t => t.employeeId === currentEmployeeId && isToday(parseISO(t.timesheetDate)) && t.status === 'draft') 
    : null;

  const handleClockIn = () => {
    if (currentEmployeeId) {
      clockIn(currentEmployeeId);
    }
  };

  const handleClockOut = () => {
    if (currentEmployeeId) {
      clockOut(currentEmployeeId);
    }
  };

  // Filter timesheets
  let filteredTimesheets = timesheets;
  if (filterStatus !== 'all') {
    filteredTimesheets = filteredTimesheets.filter(t => t.status === filterStatus);
  }
  if (filterEmployee !== 'all') {
    filteredTimesheets = filteredTimesheets.filter(t => t.employeeId === filterEmployee);
  }
  if (searchTerm) {
    filteredTimesheets = filteredTimesheets.filter(t => {
      const emp = employees.find(e => e.id === t.employeeId);
      const name = getFullName(emp).toLowerCase();
      return name.includes(searchTerm.toLowerCase());
    });
  }

  // Sort by date descending
  filteredTimesheets = [...filteredTimesheets].sort((a, b) => 
    new Date(b.timesheetDate) - new Date(a.timesheetDate)
  );

  const handleApprove = (id) => {
    updateTimesheet(id, {
      status: 'approved',
      approverId: currentUser?.employeeId,
      approvedAt: new Date().toISOString()
    });
    setShowApproveModal(null);
  };

  const handleReject = (id) => {
    updateTimesheet(id, {
      status: 'rejected',
      approverId: currentUser?.employeeId,
      approverNotes: rejectNote,
      approvedAt: new Date().toISOString()
    });
    setShowApproveModal(null);
    setRejectNote('');
  };

  // Weekly summary for current user
  const weeklySummary = useMemo(() => {
    if (!currentEmployeeId) return null;
    
    const today = new Date();
    const weekStart = subDays(today, today.getDay());
    
    const weekTimesheets = timesheets.filter(t => {
      const date = parseISO(t.timesheetDate);
      return t.employeeId === currentEmployeeId && 
             date >= weekStart && 
             t.status === 'approved';
    });
    
    const totalHours = weekTimesheets.reduce((sum, t) => sum + (t.totalHours || 0), 0);
    const overtimeHours = calculateOvertime(totalHours);
    const regularHours = calculateRegularHours(totalHours);
    
    return { totalHours, overtimeHours, regularHours };
  }, [currentEmployeeId, timesheets]);

  return (
    <div className="page-content">
      {/* Employee Clock In/Out */}
      {currentEmployeeId && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-body">
            <div className="flex justify-between items-center">
              <div>
                <h3 style={{ marginBottom: '4px' }}>Today's Time Clock</h3>
                <p className="text-muted">
                  {todayTimesheet ? (
                    <>Clocked in at {formatDate(todayTimesheet.clockIn, 'h:mm a')}</>
                  ) : (
                    <>Not clocked in yet</>
                  )}
                </p>
              </div>
              <div className="flex gap-md">
                {weeklySummary && (
                  <div className="text-sm" style={{ textAlign: 'right', marginRight: '16px' }}>
                    <div>This Week: <strong>{weeklySummary.totalHours.toFixed(1)}h</strong></div>
                    <div className="text-muted">
                      Regular: {weeklySummary.regularHours.toFixed(1)}h | 
                      Overtime: {weeklySummary.overtimeHours.toFixed(1)}h
                    </div>
                  </div>
                )}
                {!todayTimesheet ? (
                  <button className="btn btn-success" onClick={handleClockIn}>
                    <Play size={18} />
                    Clock In
                  </button>
                ) : !todayTimesheet.clockOut ? (
                  <button className="btn btn-danger" onClick={handleClockOut}>
                    <Square size={18} />
                    Clock Out
                  </button>
                ) : (
                  <div className="badge badge-success">
                    <Check size={14} /> Completed
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Actions */}
      <div className="flex justify-between items-center" style={{ marginBottom: '24px' }}>
        <div className="flex gap-md">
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
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: '150px' }}
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          {isManager && (
            <select
              className="form-select"
              value={filterEmployee}
              onChange={(e) => setFilterEmployee(e.target.value)}
              style={{ width: '180px' }}
            >
              <option value="all">All Employees</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{getFullName(emp)}</option>
              ))}
            </select>
          )}
        </div>
        <button className="btn btn-secondary">
          <Download size={18} />
          Export CSV
        </button>
      </div>

      {/* Timesheets Table */}
      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Date</th>
                <th>Clock In</th>
                <th>Clock Out</th>
                <th>Break</th>
                <th>Regular</th>
                <th>OT</th>
                <th>Total</th>
                <th>Status</th>
                {isManager && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredTimesheets.map(timesheet => {
                const emp = employees.find(e => e.id === timesheet.employeeId);
                return (
                  <tr key={timesheet.id}>
                    <td>
                      <div className="flex items-center gap-sm">
                        <div className="avatar avatar-sm">
                          {emp?.firstName?.[0]}{emp?.lastName?.[0]}
                        </div>
                        <span>{getFullName(emp)}</span>
                      </div>
                    </td>
                    <td>{formatDate(timesheet.timesheetDate)}</td>
                    <td>{timesheet.clockIn ? formatDate(timesheet.clockIn, 'h:mm a') : '-'}</td>
                    <td>{timesheet.clockOut ? formatDate(timesheet.clockOut, 'h:mm a') : '-'}</td>
                    <td>{timesheet.breakMinutes || 0}m</td>
                    <td>{timesheet.regularHours?.toFixed(1) || '-'}h</td>
                    <td>{timesheet.overtimeHours?.toFixed(1) || '-'}h</td>
                    <td><strong>{timesheet.totalHours?.toFixed(1) || '-'}h</strong></td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(timesheet.status)}`}>
                        {timesheet.status}
                      </span>
                    </td>
                    {isManager && (
                      <td>
                        {timesheet.status === 'pending' && (
                          <div className="flex gap-sm">
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleApprove(timesheet.id)}
                              title="Approve"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => setShowApproveModal(timesheet.id)}
                              title="Reject"
                            >
                              <X size={16} />
                            </button>
                          </div>
                        )}
                        {timesheet.status === 'draft' && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => updateTimesheet(timesheet.id, { status: 'pending' })}
                          >
                            Submit
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredTimesheets.length === 0 && (
          <div className="empty-state">
            <Clock size={48} />
            <h3>No timesheets found</h3>
            <p>There are no timesheets matching your filters</p>
          </div>
        )}
      </div>

      {/* Reject Modal */}
      {showApproveModal && (
        <div className="modal-overlay" onClick={() => setShowApproveModal(null)}>
          <div className="modal animate-fadeIn" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Reject Timesheet</h3>
              <button className="modal-close" onClick={() => setShowApproveModal(null)}>
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p>Please provide a reason for rejecting this timesheet:</p>
              <textarea
                className="form-textarea"
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                placeholder="Reason for rejection..."
              />
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowApproveModal(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={() => handleReject(showApproveModal)}>
                Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Timesheets;

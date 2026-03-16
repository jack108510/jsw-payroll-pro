import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, getFullName, getStatusBadgeClass, getLeaveTypeName, formatCurrency } from '../utils/helpers';
import { CalendarOff, Plus, Check, X, Clock } from 'lucide-react';
import Modal from '../components/Modal';

const Leave = () => {
  const { 
    employees, 
    leaveRequests, 
    leaveBalances, 
    addLeaveRequest, 
    approveLeaveRequest, 
    rejectLeaveRequest,
    currentUser 
  } = useApp();
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [showBalanceModal, setShowBalanceModal] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;
  const currentEmployeeId = currentUser?.employeeId;

  // Get leave balances for display
  const getEmployeeBalances = (employeeId) => {
    const currentYear = new Date().getFullYear();
    return leaveBalances.filter(b => 
      b.employeeId === employeeId && b.year === currentYear
    );
  };

  // Filter leave requests
  let filteredRequests = leaveRequests;
  if (filterStatus !== 'all') {
    filteredRequests = filteredRequests.filter(r => r.status === filterStatus);
  }
  if (!isManager) {
    filteredRequests = filteredRequests.filter(r => r.employeeId === currentEmployeeId);
  }

  // Sort by date descending
  filteredRequests = [...filteredRequests].sort((a, b) => 
    new Date(b.startDate) - new Date(a.startDate)
  );

  const handleSubmitRequest = (requestData) => {
    addLeaveRequest({
      ...requestData,
      employeeId: currentEmployeeId,
      status: 'pending'
    });
    setShowModal(false);
  };

  const handleApprove = (id) => {
    approveLeaveRequest(id, currentEmployeeId, '');
  };

  const handleReject = (id) => {
    rejectLeaveRequest(id, currentEmployeeId, rejectNote);
    setRejectNote('');
  };

  // Current user balances
  const currentBalances = currentEmployeeId ? getEmployeeBalances(currentEmployeeId) : [];

  return (
    <div className="page-content">
      {/* Leave Balances Card (for current user) */}
      {currentEmployeeId && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-header">
            <h3 className="card-title">My Leave Balances (2026)</h3>
            <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
              <Plus size={16} />
              Request Leave
            </button>
          </div>
          <div className="card-body">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {currentBalances.map(balance => (
                <div key={balance.leaveType} style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: '8px' }}>
                  <div className="text-sm text-muted">{getLeaveTypeName(balance.leaveType)}</div>
                  <div style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--primary-600)' }}>
                    {balance.totalAccrued - balance.totalUsed - balance.totalPending}h
                  </div>
                  <div className="text-xs text-muted">
                    Available / {balance.totalAccrued}h total
                  </div>
                  {balance.totalPending > 0 && (
                    <div className="text-xs" style={{ color: 'var(--warning)', marginTop: '4px' }}>
                      {balance.totalPending}h pending approval
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Pending Approvals (for managers) */}
      {isManager && leaveRequests.filter(r => r.status === 'pending').length > 0 && (
        <div className="card" style={{ marginBottom: '24px', borderColor: 'var(--warning)' }}>
          <div className="card-header" style={{ background: 'var(--warning-light)' }}>
            <h3 className="card-title" style={{ color: '#92400e' }}>
              <Clock size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Pending Approvals ({leaveRequests.filter(r => r.status === 'pending').length})
            </h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Type</th>
                  <th>Dates</th>
                  <th>Hours</th>
                  <th>Reason</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaveRequests.filter(r => r.status === 'pending').map(request => {
                  const emp = employees.find(e => e.id === request.employeeId);
                  return (
                    <tr key={request.id}>
                      <td>
                        <div className="flex items-center gap-sm">
                          <div className="avatar avatar-sm">{emp?.firstName?.[0]}{emp?.lastName?.[0]}</div>
                          <span>{getFullName(emp)}</span>
                        </div>
                      </td>
                      <td><span className="badge badge-info">{getLeaveTypeName(request.leaveType)}</span></td>
                      <td>{formatDate(request.startDate)} - {formatDate(request.endDate)}</td>
                      <td>{request.totalHours}h</td>
                      <td className="truncate" style={{ maxWidth: '200px' }}>{request.reason}</td>
                      <td>
                        <div className="flex gap-sm">
                          <button className="btn btn-success btn-sm" onClick={() => handleApprove(request.id)}>
                            <Check size={16} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => {
                            const note = prompt('Reason for rejection:');
                            if (note !== null) {
                              setRejectNote(note);
                              handleReject(request.id);
                            }
                          }}>
                            <X size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* All Leave Requests */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Leave Requests</h3>
          <div className="flex gap-md">
            {isManager && (
              <select
                className="form-select"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ width: '150px' }}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            )}
          </div>
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Type</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Hours</th>
                <th>Reason</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredRequests.map(request => {
                const emp = employees.find(e => e.id === request.employeeId);
                return (
                  <tr key={request.id}>
                    <td>
                      <div className="flex items-center gap-sm">
                        <div className="avatar avatar-sm">{emp?.firstName?.[0]}{emp?.lastName?.[0]}</div>
                        <span>{getFullName(emp)}</span>
                      </div>
                    </td>
                    <td>{getLeaveTypeName(request.leaveType)}</td>
                    <td>{formatDate(request.startDate)}</td>
                    <td>{formatDate(request.endDate)}</td>
                    <td>{request.totalHours}h</td>
                    <td className="truncate" style={{ maxWidth: '200px' }}>{request.reason}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(request.status)}`}>
                        {request.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredRequests.length === 0 && (
          <div className="empty-state">
            <CalendarOff size={48} />
            <h3>No leave requests</h3>
            <p>There are no leave requests to display</p>
          </div>
        )}
      </div>

      {/* Request Leave Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Request Leave"
        size="md"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => document.getElementById('leaveForm').dispatchEvent(new Event('submit', { bubbles: true }))}>
              Submit Request
            </button>
          </>
        }
      >
        <LeaveForm onSave={handleSubmitRequest} />
      </Modal>
    </div>
  );
};

const LeaveForm = ({ onSave }) => {
  const [formData, setFormData] = useState({
    leaveType: 'pto',
    startDate: '',
    endDate: '',
    reason: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calculate total hours
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
    const totalHours = days * 8;

    onSave({
      ...formData,
      totalHours
    });
  };

  return (
    <form id="leaveForm" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Leave Type *</label>
        <select
          className="form-select"
          value={formData.leaveType}
          onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
        >
          <option value="pto">Paid Time Off</option>
          <option value="sick">Sick Leave</option>
          <option value="bereavement">Bereavement</option>
          <option value="jury_duty">Jury Duty</option>
          <option value="fmla">FMLA</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Start Date *</label>
          <input
            type="date"
            className="form-input"
            value={formData.startDate}
            onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">End Date *</label>
          <input
            type="date"
            className="form-input"
            value={formData.endDate}
            onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            min={formData.startDate}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Reason</label>
        <textarea
          className="form-textarea"
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          placeholder="Please provide a reason for your leave request..."
        />
      </div>
    </form>
  );
};

export default Leave;

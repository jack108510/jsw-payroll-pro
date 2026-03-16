import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, getFullName, getStatusBadgeClass, formatCurrency } from '../utils/helpers';
import { Clock, Plus, Check, X, AlertTriangle } from 'lucide-react';
import Modal from '../components/Modal';

const Overtime = () => {
  const { 
    employees, 
    overtimeRequests, 
    addOvertimeRequest, 
    approveOvertimeRequest, 
    rejectOvertimeRequest,
    currentUser,
    settings 
  } = useApp();
  const [filterStatus, setFilterStatus] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [rejectNote, setRejectNote] = useState('');

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;
  const currentEmployeeId = currentUser?.employeeId;

  // Filter overtime requests
  let filteredRequests = overtimeRequests;
  if (filterStatus !== 'all') {
    filteredRequests = filteredRequests.filter(r => r.status === filterStatus);
  }
  if (!isManager) {
    filteredRequests = filteredRequests.filter(r => r.employeeId === currentEmployeeId);
  }

  // Sort by date descending
  filteredRequests = [...filteredRequests].sort((a, b) => 
    new Date(b.requestDate) - new Date(a.requestDate)
  );

  const handleSubmitRequest = (requestData) => {
    addOvertimeRequest({
      ...requestData,
      employeeId: currentEmployeeId,
      requesterId: currentEmployeeId,
      status: 'pending'
    });
    setShowModal(false);
  };

  const handleApprove = (id) => {
    approveOvertimeRequest(id, currentEmployeeId, 'Approved');
  };

  const handleReject = (id) => {
    const note = prompt('Reason for rejection:');
    if (note) {
      rejectOvertimeRequest(id, currentEmployeeId, note);
    }
  };

  // Stats
  const pendingCount = overtimeRequests.filter(r => r.status === 'pending').length;
  const approvedThisMonth = overtimeRequests.filter(r => 
    r.status === 'approved' && 
    new Date(r.requestDate).getMonth() === new Date().getMonth()
  ).length;

  return (
    <div className="page-content">
      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: '24px' }}>
        <div className="stat-card animate-fadeIn">
          <div className="stat-icon warning">
            <Clock />
          </div>
          <div className="stat-content">
            <div className="stat-value">{pendingCount}</div>
            <div className="stat-label">Pending Requests</div>
          </div>
        </div>
        <div className="stat-card animate-fadeIn stagger-2">
          <div className="stat-icon success">
            <Check />
          </div>
          <div className="stat-content">
            <div className="stat-value">{approvedThisMonth}</div>
            <div className="stat-label">Approved This Month</div>
          </div>
        </div>
        <div className="stat-card animate-fadeIn stagger-3">
          <div className="stat-icon primary">
            <AlertTriangle />
          </div>
          <div className="stat-content">
            <div className="stat-value">1.5x</div>
            <div className="stat-label">Overtime Rate</div>
          </div>
        </div>
        <div className="stat-card animate-fadeIn stagger-4">
          <div className="stat-icon primary">
            <Clock />
          </div>
          <div className="stat-content">
            <div className="stat-value">{settings.maxOvertimeHoursPerWeek || 40}h</div>
            <div className="stat-label">Weekly Limit</div>
          </div>
        </div>
      </div>

      {/* Request Overtime Button */}
      {currentEmployeeId && (
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-body">
            <div className="flex justify-between items-center">
              <div>
                <h3>Need to work overtime?</h3>
                <p className="text-muted">Submit a request for manager approval</p>
              </div>
              <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                <Plus size={18} />
                Request Overtime
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pending Approvals */}
      {isManager && pendingCount > 0 && (
        <div className="card" style={{ marginBottom: '24px', borderColor: 'var(--warning)' }}>
          <div className="card-header" style={{ background: 'var(--warning-light)' }}>
            <h3 className="card-title" style={{ color: '#92400e' }}>
              <Clock size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Pending Approval ({pendingCount})
            </h3>
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Hours</th>
                  <th>Reason</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {overtimeRequests.filter(r => r.status === 'pending').map(request => {
                  const emp = employees.find(e => e.id === request.employeeId);
                  return (
                    <tr key={request.id}>
                      <td>
                        <div className="flex items-center gap-sm">
                          <div className="avatar avatar-sm">{emp?.firstName?.[0]}{emp?.lastName?.[0]}</div>
                          <span>{getFullName(emp)}</span>
                        </div>
                      </td>
                      <td>{formatDate(request.requestDate)}</td>
                      <td>{request.startTime} - {request.endTime}</td>
                      <td><strong>{request.totalHours}h</strong></td>
                      <td className="truncate" style={{ maxWidth: '200px' }}>{request.reason}</td>
                      <td>
                        <div className="flex gap-sm">
                          <button className="btn btn-success btn-sm" onClick={() => handleApprove(request.id)}>
                            <Check size={16} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleReject(request.id)}>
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

      {/* All Overtime Requests */}
      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Overtime History</h3>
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
        </div>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Requested</th>
                <th>Date</th>
                <th>Time</th>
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
                    <td>{formatDate(request.requestDate)}</td>
                    <td>{formatDate(request.requestDate)}</td>
                    <td>{request.startTime} - {request.endTime}</td>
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
            <Clock size={48} />
            <h3>No overtime requests</h3>
            <p>There are no overtime requests to display</p>
          </div>
        )}
      </div>

      {/* Request Overtime Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Request Overtime"
        size="md"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => document.getElementById('overtimeForm').dispatchEvent(new Event('submit', { bubbles: true }))}>
              Submit Request
            </button>
          </>
        }
      >
        <OvertimeForm onSave={handleSubmitRequest} />
      </Modal>
    </div>
  );
};

const OvertimeForm = ({ onSave }) => {
  const [formData, setFormData] = useState({
    requestDate: new Date().toISOString().split('T')[0],
    startTime: '17:00',
    endTime: '21:00',
    reason: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Calculate hours
    const [startH, startM] = formData.startTime.split(':').map(Number);
    const [endH, endM] = formData.endTime.split(':').map(Number);
    let hours = endH - startH;
    let minutes = endM - startM;
    if (minutes < 0) {
      hours -= 1;
      minutes += 60;
    }
    const totalHours = hours + minutes / 60;

    onSave({
      ...formData,
      totalHours
    });
  };

  return (
    <form id="overtimeForm" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Date *</label>
        <input
          type="date"
          className="form-input"
          value={formData.requestDate}
          onChange={(e) => setFormData({ ...formData, requestDate: e.target.value })}
          required
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Start Time *</label>
          <input
            type="time"
            className="form-input"
            value={formData.startTime}
            onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">End Time *</label>
          <input
            type="time"
            className="form-input"
            value={formData.endTime}
            onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Reason *</label>
        <textarea
          className="form-textarea"
          value={formData.reason}
          onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
          placeholder="Please explain why overtime is needed..."
          required
        />
      </div>

      <div className="alert alert-info">
        <AlertTriangle size={20} />
        <span>
          Overtime will be paid at 1.5x your regular hourly rate. 
          All overtime requests require manager approval.
        </span>
      </div>
    </form>
  );
};

export default Overtime;

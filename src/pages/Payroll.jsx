import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, formatCurrency, getFullName, getStatusBadgeClass } from '../utils/helpers';
import { DollarSign, Play, Download, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { format, parseISO, subDays, subWeeks } from 'date-fns';

const Payroll = () => {
  const { employees, payrollRuns, payrollEntries, processPayroll, currentUser, settings } = useApp();
  const [selectedRun, setSelectedRun] = useState(null);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [payPeriod, setPayPeriod] = useState({
    startDate: format(subWeeks(new Date(), 1), 'yyyy-MM-dd'),
    endDate: format(subDays(new Date(), 1), 'yyyy-MM-dd')
  });

  const isAdmin = currentUser?.role === 'admin';

  // Calculate summary stats
  const lastRun = payrollRuns.find(r => r.status === 'posted') || payrollRuns[0];
  const pendingRuns = payrollRuns.filter(r => r.status === 'processing');
  const totalEmployees = employees.filter(e => e.status === 'active').length;

  const stats = [
    {
      label: 'Last Payroll Run',
      value: lastRun ? formatDate(lastRun.runDate) : 'N/A',
      subValue: lastRun ? `${lastRun.employeeCount} employees` : '-',
      icon: FileText,
      color: 'primary'
    },
    {
      label: 'Total Gross (Last)',
      value: lastRun ? formatCurrency(lastRun.totalGrossPay) : '$0.00',
      icon: DollarSign,
      color: 'success'
    },
    {
      label: 'Total Net (Last)',
      value: lastRun ? formatCurrency(lastRun.totalNetPay) : '$0.00',
      icon: DollarSign,
      color: 'success'
    },
    {
      label: 'Active Employees',
      value: totalEmployees,
      subValue: `${payrollRuns.length} payroll runs`,
      icon: CheckCircle,
      color: 'primary'
    }
  ];

  const handleProcessPayroll = () => {
    processPayroll(payPeriod.startDate, payPeriod.endDate);
    setShowProcessModal(false);
  };

  const getRunEntries = (runId) => {
    return payrollEntries.filter(e => e.payrollRunId === runId);
  };

  return (
    <div className="page-content">
      {/* Stats */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={stat.label} className={`stat-card animate-fadeIn stagger-${index + 1}`}>
            <div className={`stat-icon ${stat.color}`}>
              <stat.icon />
            </div>
            <div className="stat-content">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
              {stat.subValue && <div className="text-xs text-muted">{stat.subValue}</div>}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Payroll Runs List */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Payroll History</h3>
            {isAdmin && (
              <button className="btn btn-primary btn-sm" onClick={() => setShowProcessModal(true)}>
                <Play size={16} />
                Run Payroll
              </button>
            )}
          </div>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Run Date</th>
                  <th>Employees</th>
                  <th>Total Gross</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payrollRuns.map(run => (
                  <tr 
                    key={run.id} 
                    onClick={() => setSelectedRun(run)}
                    style={{ cursor: 'pointer', background: selectedRun?.id === run.id ? 'var(--gray-50)' : 'transparent' }}
                  >
                    <td>
                      {formatDate(run.payPeriodStart, 'MMM d')} - {formatDate(run.payPeriodEnd, 'MMM d, yyyy')}
                    </td>
                    <td>{formatDate(run.runDate)}</td>
                    <td>{run.employeeCount}</td>
                    <td className="font-mono">{formatCurrency(run.totalGrossPay)}</td>
                    <td>
                      <span className={`badge ${getStatusBadgeClass(run.status)}`}>
                        {run.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {payrollRuns.length === 0 && (
            <div className="empty-state">
              <DollarSign size={32} />
              <p>No payroll runs yet</p>
            </div>
          )}
        </div>

        {/* Payroll Details */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              {selectedRun ? `Payroll Details - ${selectedRun.id}` : 'Select a Run'}
            </h3>
            {selectedRun && (
              <button className="btn btn-secondary btn-sm">
                <Download size={16} />
                Export
              </button>
            )}
          </div>
          {selectedRun ? (
            <div className="card-body">
              {/* Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                <div style={{ padding: '16px', background: 'var(--gray-50)', borderRadius: '8px', textAlign: 'center' }}>
                  <div className="text-sm text-muted">Gross Pay</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '700' }}>{formatCurrency(selectedRun.totalGrossPay)}</div>
                </div>
                <div style={{ padding: '16px', background: 'var(--danger-light)', borderRadius: '8px', textAlign: 'center' }}>
                  <div className="text-sm" style={{ color: '#991b1b' }}>Deductions</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#991b1b' }}>{formatCurrency(selectedRun.totalDeductions)}</div>
                </div>
                <div style={{ padding: '16px', background: 'var(--success-light)', borderRadius: '8px', textAlign: 'center' }}>
                  <div className="text-sm" style={{ color: '#065f46' }}>Net Pay</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: '700', color: '#065f46' }}>{formatCurrency(selectedRun.totalNetPay)}</div>
                </div>
              </div>

              {/* Entries */}
              <h4 style={{ marginBottom: '12px' }}>Employee Breakdown</h4>
              <div className="table-container">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Employee</th>
                      <th>Reg. Hours</th>
                      <th>OT Hours</th>
                      <th>Gross</th>
                      <th>Deductions</th>
                      <th>Net Pay</th>
                    </tr>
                  </thead>
                  <tbody>
                    {getRunEntries(selectedRun.id).map(entry => {
                      const emp = employees.find(e => e.id === entry.employeeId);
                      return (
                        <tr key={entry.id}>
                          <td>{getFullName(emp)}</td>
                          <td>{entry.regularHours?.toFixed(1)}h</td>
                          <td>{entry.overtimeHours?.toFixed(1)}h</td>
                          <td className="font-mono">{formatCurrency(entry.grossPay)}</td>
                          <td className="font-mono" style={{ color: 'var(--danger)' }}>-{formatCurrency(entry.totalDeductions)}</td>
                          <td className="font-mono" style={{ fontWeight: '600', color: 'var(--success)' }}>{formatCurrency(entry.netPay)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <FileText size={48} />
              <h3>No Payroll Run Selected</h3>
              <p>Select a payroll run from the list to view details</p>
            </div>
          )}
        </div>
      </div>

      {/* Process Payroll Modal */}
      {showProcessModal && (
        <div className="modal-overlay" onClick={() => setShowProcessModal(false)}>
          <div className="modal animate-fadeIn" style={{ maxWidth: '480px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Process Payroll</h3>
            </div>
            <div className="modal-body">
              <div className="alert alert-warning" style={{ marginBottom: '16px' }}>
                <AlertCircle size={20} />
                <span>
                  This will process payroll for the pay period below. 
                  Make sure all timesheets are approved before running payroll.
                </span>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Pay Period Start</label>
                  <input
                    type="date"
                    className="form-input"
                    value={payPeriod.startDate}
                    onChange={(e) => setPayPeriod({ ...payPeriod, startDate: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Pay Period End</label>
                  <input
                    type="date"
                    className="form-input"
                    value={payPeriod.endDate}
                    onChange={(e) => setPayPeriod({ ...payPeriod, endDate: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ padding: '12px', background: 'var(--gray-50)', borderRadius: '8px' }}>
                <div className="text-sm text-muted">Employees to be processed</div>
                <div style={{ fontSize: '1.25rem', fontWeight: '600' }}>
                  {employees.filter(e => e.status === 'active').length} active employees
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowProcessModal(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleProcessPayroll}>
                <Play size={18} />
                Process Payroll
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Payroll;

import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, getFullName } from '../utils/helpers';
import { FileText, Search, Filter, Download, Shield, User, Clock, Settings, DollarSign, Calendar } from 'lucide-react';

const AuditLogs = () => {
  const { auditLogs, employees } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [filterEntity, setFilterEntity] = useState('all');

  // Filter audit logs
  let filteredLogs = auditLogs;
  if (searchTerm) {
    filteredLogs = filteredLogs.filter(log => {
      const emp = employees.find(e => e.id === log.userId);
      const name = getFullName(emp)?.toLowerCase() || '';
      return name.includes(searchTerm.toLowerCase()) ||
             log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
             log.entityType.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }
  if (filterAction !== 'all') {
    filteredLogs = filteredLogs.filter(log => log.action === filterAction);
  }
  if (filterEntity !== 'all') {
    filteredLogs = filteredLogs.filter(log => log.entityType === filterEntity);
  }

  // Sort by date descending
  filteredLogs = [...filteredLogs].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  );

  const getActionIcon = (action) => {
    switch (action) {
      case 'LOGIN':
      case 'LOGOUT':
        return <User size={16} />;
      case 'CREATE':
        return <Plus size={16} />;
      case 'UPDATE':
        return <Settings size={16} />;
      case 'DELETE':
        return <Trash2 size={16} />;
      case 'APPROVE':
        return <CheckCircle size={16} />;
      case 'PROCESS':
        return <DollarSign size={16} />;
      default:
        return <FileText size={16} />;
    }
  };

  const getActionBadge = (action) => {
    const styles = {
      LOGIN: { bg: 'var(--success-light)', color: '#065f46' },
      LOGOUT: { bg: 'var(--gray-100)', color: 'var(--gray-600)' },
      CREATE: { bg: 'var(--success-light)', color: '#065f46' },
      UPDATE: { bg: 'var(--info-light)', color: '#1e40af' },
      DELETE: { bg: 'var(--danger-light)', color: '#991b1b' },
      APPROVE: { bg: 'var(--success-light)', color: '#065f46' },
      REJECT: { bg: 'var(--danger-light)', color: '#991b1b' },
      PROCESS: { bg: 'var(--primary-100)', color: 'var(--primary-700)' }
    };
    return styles[action] || styles.UPDATE;
  };

  const getEntityIcon = (entityType) => {
    switch (entityType) {
      case 'user':
        return <User size={16} />;
      case 'employee':
        return <User size={16} />;
      case 'schedule':
      case 'timesheet':
        return <Calendar size={16} />;
      case 'payroll_run':
      case 'payroll_entry':
        return <DollarSign size={16} />;
      default:
        return <FileText size={16} />;
    }
  };

  // Unique actions and entities for filters
  const uniqueActions = [...new Set(auditLogs.map(l => l.action))];
  const uniqueEntities = [...new Set(auditLogs.map(l => l.entityType))];

  return (
    <div className="page-content">
      {/* Header */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-body">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-md">
              <div className="stat-icon primary">
                <Shield />
              </div>
              <div>
                <h3 style={{ marginBottom: '4px' }}>Audit Logs</h3>
                <p className="text-muted text-sm">Track all system activities and changes</p>
              </div>
            </div>
            <button className="btn btn-secondary">
              <Download size={18} />
              Export Logs
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-md" style={{ marginBottom: '24px' }}>
        <div className="search-box" style={{ flex: 1, maxWidth: '400px' }}>
          <Search />
          <input
            type="text"
            className="form-input"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '40px' }}
          />
        </div>
        <select
          className="form-select"
          value={filterAction}
          onChange={(e) => setFilterAction(e.target.value)}
          style={{ width: '150px' }}
        >
          <option value="all">All Actions</option>
          {uniqueActions.map(action => (
            <option key={action} value={action}>{action}</option>
          ))}
        </select>
        <select
          className="form-select"
          value={filterEntity}
          onChange={(e) => setFilterEntity(e.target.value)}
          style={{ width: '180px' }}
        >
          <option value="all">All Entities</option>
          {uniqueEntities.map(entity => (
            <option key={entity} value={entity}>{entity.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Logs Table */}
      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Entity</th>
                <th>Entity ID</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map(log => {
                const user = employees.find(e => e.id === log.userId);
                const style = getActionBadge(log.action);
                return (
                  <tr key={log.id}>
                    <td>
                      <div className="text-sm">{formatDate(log.timestamp, 'MMM d, yyyy')}</div>
                      <div className="text-xs text-muted">{formatDate(log.timestamp, 'h:mm:ss a')}</div>
                    </td>
                    <td>
                      <div className="flex items-center gap-sm">
                        <div className="avatar avatar-sm">
                          {user?.firstName?.[0]}{user?.lastName?.[0]}
                        </div>
                        <span>{getFullName(user) || log.userId}</span>
                      </div>
                    </td>
                    <td>
                      <span 
                        className="badge"
                        style={{ background: style.bg, color: style.color }}
                      >
                        {getActionIcon(log.action)}
                        <span style={{ marginLeft: '4px' }}>{log.action}</span>
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-sm">
                        {getEntityIcon(log.entityType)}
                        <span>{log.entityType.replace(/_/g, ' ')}</span>
                      </div>
                    </td>
                    <td>
                      <code className="text-sm">{log.entityId || '-'}</code>
                    </td>
                    <td>
                      {log.oldValue || log.newValue ? (
                        <div className="text-sm">
                          {log.oldValue && (
                            <div style={{ color: 'var(--danger)' }}>
                              From: {JSON.stringify(log.oldValue).slice(0, 50)}
                            </div>
                          )}
                          {log.newValue && (
                            <div style={{ color: 'var(--success)' }}>
                              To: {JSON.stringify(log.newValue).slice(0, 50)}
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-muted">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filteredLogs.length === 0 && (
          <div className="empty-state">
            <FileText size={48} />
            <h3>No audit logs found</h3>
            <p>There are no logs matching your filters</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Plus = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);

const Trash2 = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
  </svg>
);

const CheckCircle = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

export default AuditLogs;

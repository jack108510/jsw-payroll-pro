import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Settings as SettingsIcon, Save, Shield, DollarSign, Clock } from 'lucide-react';

const Settings = () => {
  const { settings, addNotification } = useApp();
  const [formData, setFormData] = useState({
    payPeriodType: settings.payPeriodType || 'biweekly',
    overtimeRate: settings.overtimeRate || 1.5,
    doubleTimeRate: settings.doubleTimeRate || 2.0,
    maxOvertimeHoursPerWeek: settings.maxOvertimeHoursPerWeek || 40,
    workDayHours: settings.workDayHours || 8
  });

  const handleSave = () => {
    // In a real app, this would save to backend
    addNotification('Settings saved successfully', 'success');
  };

  return (
    <div className="page-content">
      <div style={{ maxWidth: '800px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              <Clock size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Payroll Settings
            </h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Pay Period Type</label>
              <select
                className="form-select"
                value={formData.payPeriodType}
                onChange={(e) => setFormData({ ...formData, payPeriodType: e.target.value })}
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
              </select>
              <p className="text-sm text-muted" style={{ marginTop: '4px' }}>
                How often employees are paid
              </p>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Regular Work Hours per Day</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.workDayHours}
                  onChange={(e) => setFormData({ ...formData, workDayHours: parseFloat(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Weekly Overtime Threshold (Hours)</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.maxOvertimeHoursPerWeek}
                  onChange={(e) => setFormData({ ...formData, maxOvertimeHoursPerWeek: parseFloat(e.target.value) })}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: '24px' }}>
          <div className="card-header">
            <h3 className="card-title">
              <DollarSign size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Overtime Rates
            </h3>
          </div>
          <div className="card-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Overtime Rate (1.5x = time and a half)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={formData.overtimeRate}
                  onChange={(e) => setFormData({ ...formData, overtimeRate: parseFloat(e.target.value) })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Double Time Rate (2x = double)</label>
                <input
                  type="number"
                  step="0.1"
                  className="form-input"
                  value={formData.doubleTimeRate}
                  onChange={(e) => setFormData({ ...formData, doubleTimeRate: parseFloat(e.target.value) })}
                />
              </div>
            </div>
            <div className="alert alert-info">
              <Info size={20} />
              <span>
                FLSA requires overtime pay at 1.5x for hours worked over 40 in a workweek for non-exempt employees.
              </span>
            </div>
          </div>
        </div>

        <div className="card" style={{ marginTop: '24px' }}>
          <div className="card-header">
            <h3 className="card-title">
              <Shield size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
              Security & Compliance
            </h3>
          </div>
          <div className="card-body">
            <div className="form-group">
              <label className="form-label">Session Timeout (minutes)</label>
              <input
                type="number"
                className="form-input"
                defaultValue={30}
                style={{ width: '200px' }}
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <input type="checkbox" defaultChecked style={{ marginRight: '8px' }} />
                Require password change every 90 days
              </label>
            </div>
            <div className="form-group">
              <label className="form-label">
                <input type="checkbox" defaultChecked style={{ marginRight: '8px' }} />
                Enable two-factor authentication
              </label>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '24px', textAlign: 'right' }}>
          <button className="btn btn-primary" onClick={handleSave}>
            <Save size={18} />
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

const Info = ({ size, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <circle cx="12" cy="12" r="10"/>
    <line x1="12" y1="16" x2="12" y2="12"/>
    <line x1="12" y1="8" x2="12.01" y2="8"/>
  </svg>
);

export default Settings;

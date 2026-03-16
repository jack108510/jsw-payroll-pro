import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, formatCurrency, getFullName, getStatusBadgeClass, getEmployeeTypeName, filterBySearch, maskSSN } from '../utils/helpers';
import { Plus, Search, Edit, Trash2, Eye, X } from 'lucide-react';
import Modal from '../components/Modal';

const Employees = () => {
  const { employees, clinics, departments, addEmployee, updateEmployee, deleteEmployee, currentUser } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [viewEmployee, setViewEmployee] = useState(null);

  const isAdmin = currentUser?.role === 'admin';

  // Filter employees
  let filteredEmployees = employees;
  if (searchTerm) {
    filteredEmployees = filterBySearch(filteredEmployees, searchTerm, ['firstName', 'lastName', 'email', 'employeeId']);
  }
  if (filterStatus !== 'all') {
    filteredEmployees = filteredEmployees.filter(e => e.status === filterStatus);
  }
  if (filterType !== 'all') {
    filteredEmployees = filteredEmployees.filter(e => e.employeeType === filterType);
  }

  const handleSaveEmployee = (employeeData) => {
    if (editingEmployee) {
      updateEmployee(editingEmployee.id, employeeData);
    } else {
      addEmployee(employeeData);
    }
    setShowModal(false);
    setEditingEmployee(null);
  };

  const handleDeleteEmployee = (id) => {
    if (confirm('Are you sure you want to deactivate this employee?')) {
      deleteEmployee(id);
    }
  };

  return (
    <div className="page-content">
      {/* Header Actions */}
      <div className="flex justify-between items-center" style={{ marginBottom: '24px' }}>
        <div className="flex gap-md">
          <div className="search-box">
            <Search />
            <input
              type="text"
              className="form-input"
              placeholder="Search employees..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '280px', paddingLeft: '40px' }}
            />
          </div>
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ width: '150px' }}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
          </select>
          <select
            className="form-select"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            style={{ width: '150px' }}
          >
            <option value="all">All Types</option>
            <option value="full_time">Full-time</option>
            <option value="part_time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="intern">Intern</option>
          </select>
        </div>
        {isAdmin && (
          <button className="btn btn-primary" onClick={() => { setEditingEmployee(null); setShowModal(true); }}>
            <Plus size={18} />
            Add Employee
          </button>
        )}
      </div>

      {/* Employee Table */}
      <div className="card">
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>ID</th>
                <th>Department</th>
                <th>Job Title</th>
                <th>Type</th>
                <th>Rate/Salary</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(employee => (
                <tr key={employee.id}>
                  <td>
                    <div className="flex items-center gap-sm">
                      <div className="avatar">
                        {employee.firstName[0]}{employee.lastName[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: '600' }}>{getFullName(employee)}</div>
                        <div className="text-sm text-muted">{employee.email}</div>
                      </div>
                    </div>
                  </td>
                  <td><code>{employee.id}</code></td>
                  <td>{employee.department}</td>
                  <td>{employee.jobTitle}</td>
                  <td>{getEmployeeTypeName(employee.employeeType)}</td>
                  <td>
                    {employee.hourlyRate ? (
                      <span className="font-mono">{formatCurrency(employee.hourlyRate)}/hr</span>
                    ) : (
                      <span className="font-mono">{formatCurrency(employee.salary)}/yr</span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${getStatusBadgeClass(employee.status)}`}>
                      {employee.status}
                    </span>
                  </td>
                  <td>
                    <div className="flex gap-sm">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setViewEmployee(employee)}
                        title="View"
                      >
                        <Eye size={16} />
                      </button>
                      {isAdmin && (
                        <>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => { setEditingEmployee(employee); setShowModal(true); }}
                            title="Edit"
                          >
                            <Edit size={16} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleDeleteEmployee(employee.id)}
                            title="Deactivate"
                            style={{ color: 'var(--danger)' }}
                          >
                            <Trash2 size={16} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filteredEmployees.length === 0 && (
          <div className="empty-state">
            <p>No employees found</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingEmployee(null); }}
        title={editingEmployee ? 'Edit Employee' : 'Add New Employee'}
        size="lg"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => { setShowModal(false); setEditingEmployee(null); }}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => document.getElementById('employeeForm').dispatchEvent(new Event('submit', { bubbles: true }))}>
              {editingEmployee ? 'Update' : 'Create'} Employee
            </button>
          </>
        }
      >
        <EmployeeForm
          employee={editingEmployee}
          clinics={clinics}
          onSave={handleSaveEmployee}
        />
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={!!viewEmployee}
        onClose={() => setViewEmployee(null)}
        title="Employee Details"
        size="lg"
      >
        {viewEmployee && (
          <EmployeeDetails employee={viewEmployee} clinics={clinics} />
        )}
      </Modal>
    </div>
  );
};

const EmployeeForm = ({ employee, clinics, onSave }) => {
  const [formData, setFormData] = useState({
    firstName: employee?.firstName || '',
    middleName: employee?.middleName || '',
    lastName: employee?.lastName || '',
    email: employee?.email || '',
    phone: employee?.phone || '',
    address: employee?.address || '',
    emergencyContact: employee?.emergencyContact || '',
    emergencyPhone: employee?.emergencyPhone || '',
    employeeType: employee?.employeeType || 'full_time',
    department: employee?.department || 'Clinical',
    jobTitle: employee?.jobTitle || '',
    hireDate: employee?.hireDate || new Date().toISOString().split('T')[0],
    hourlyRate: employee?.hourlyRate || '',
    salary: employee?.salary || '',
    status: employee?.status || 'active',
    clinicId: employee?.clinicId || 'CLIN001'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      hourlyRate: formData.hourlyRate ? parseFloat(formData.hourlyRate) : null,
      salary: formData.salary ? parseFloat(formData.salary) : null
    });
  };

  return (
    <form id="employeeForm" onSubmit={handleSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">First Name *</label>
          <input
            type="text"
            className="form-input"
            value={formData.firstName}
            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Middle Name</label>
          <input
            type="text"
            className="form-input"
            value={formData.middleName}
            onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Last Name *</label>
          <input
            type="text"
            className="form-input"
            value={formData.lastName}
            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Email *</label>
          <input
            type="email"
            className="form-input"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Phone</label>
          <input
            type="tel"
            className="form-input"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Address</label>
        <input
          type="text"
          className="form-input"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
        />
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Emergency Contact</label>
          <input
            type="text"
            className="form-input"
            value={formData.emergencyContact}
            onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Emergency Phone</label>
          <input
            type="tel"
            className="form-input"
            value={formData.emergencyPhone}
            onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Employee Type *</label>
          <select
            className="form-select"
            value={formData.employeeType}
            onChange={(e) => setFormData({ ...formData, employeeType: e.target.value })}
          >
            <option value="full_time">Full-time</option>
            <option value="part_time">Part-time</option>
            <option value="contract">Contract</option>
            <option value="intern">Intern</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Department *</label>
          <select
            className="form-select"
            value={formData.department}
            onChange={(e) => setFormData({ ...formData, department: e.target.value })}
          >
            <option value="Clinical">Clinical</option>
            <option value="Administrative">Administrative</option>
            <option value="HR">HR</option>
            <option value="IT">IT</option>
            <option value="Finance">Finance</option>
          </select>
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Job Title</label>
          <input
            type="text"
            className="form-input"
            value={formData.jobTitle}
            onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Hire Date *</label>
          <input
            type="date"
            className="form-input"
            value={formData.hireDate}
            onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Hourly Rate</label>
          <input
            type="number"
            step="0.01"
            className="form-input"
            value={formData.hourlyRate}
            onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
            placeholder="0.00"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Annual Salary</label>
          <input
            type="number"
            step="0.01"
            className="form-input"
            value={formData.salary}
            onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
            placeholder="0.00"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Status</label>
          <select
            className="form-select"
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
          </select>
        </div>
      </div>
    </form>
  );
};

const EmployeeDetails = ({ employee, clinics }) => {
  const clinic = clinics.find(c => c.id === employee.clinicId);

  return (
    <div>
      <div className="flex gap-lg items-center" style={{ marginBottom: '24px' }}>
        <div className="avatar avatar-lg">
          {employee.firstName[0]}{employee.lastName[0]}
        </div>
        <div>
          <h2 style={{ marginBottom: '4px' }}>{getFullName(employee)}</h2>
          <p className="text-muted">{employee.jobTitle} - {employee.department}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div>
          <h4 style={{ marginBottom: '12px' }}>Personal Information</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div><strong>Employee ID:</strong> <code>{employee.id}</code></div>
            <div><strong>Email:</strong> {employee.email}</div>
            <div><strong>Phone:</strong> {employee.phone}</div>
            <div><strong>Address:</strong> {employee.address}</div>
          </div>
        </div>

        <div>
          <h4 style={{ marginBottom: '12px' }}>Employment Details</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div><strong>Type:</strong> {getEmployeeTypeName(employee.employeeType)}</div>
            <div><strong>Department:</strong> {employee.department}</div>
            <div><strong>Hire Date:</strong> {formatDate(employee.hireDate)}</div>
            <div><strong>Status:</strong> <span className={`badge ${getStatusBadgeClass(employee.status)}`}>{employee.status}</span></div>
          </div>
        </div>

        <div>
          <h4 style={{ marginBottom: '12px' }}>Compensation</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {employee.hourlyRate ? (
              <div><strong>Hourly Rate:</strong> {formatCurrency(employee.hourlyRate)}</div>
            ) : (
              <div><strong>Annual Salary:</strong> {formatCurrency(employee.salary)}</div>
            )}
          </div>
        </div>

        <div>
          <h4 style={{ marginBottom: '12px' }}>Emergency Contact</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div><strong>Name:</strong> {employee.emergencyContact}</div>
            <div><strong>Phone:</strong> {employee.emergencyPhone}</div>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '24px', padding: '16px', background: 'var(--gray-50)', borderRadius: '8px' }}>
        <h4 style={{ marginBottom: '12px', color: 'var(--danger)' }}>Sensitive Data (Admin Only)</h4>
        <div style={{ display: 'flex', gap: '24px' }}>
          <div><strong>SSN:</strong> {maskSSN(employee.ssn)}</div>
          <div><strong>Bank Account:</strong> {employee.bankAccount}</div>
        </div>
      </div>
    </div>
  );
};

export default Employees;

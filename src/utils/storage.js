// Storage utility for localStorage operations

const STORAGE_KEYS = {
  EMPLOYEES: 'jsw_payroll_employees',
  CLINICS: 'jsw_payroll_clinics',
  DEPARTMENTS: 'jsw_payroll_departments',
  SCHEDULES: 'jsw_payroll_schedules',
  TIMESHEETS: 'jsw_payroll_timesheets',
  LEAVE_REQUESTS: 'jsw_payroll_leave_requests',
  LEAVE_BALANCES: 'jsw_payroll_leave_balances',
  OVERTIME_REQUESTS: 'jsw_payroll_overtime_requests',
  PAYROLL_RUNS: 'jsw_payroll_runs',
  PAYROLL_ENTRIES: 'jsw_payroll_entries',
  AUDIT_LOGS: 'jsw_payroll_audit_logs',
  USERS: 'jsw_payroll_users',
  SETTINGS: 'jsw_payroll_settings',
  CURRENT_USER: 'jsw_payroll_current_user'
};

export const storage = {
  // Generic get/set
  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (e) {
      console.error('Storage get error:', e);
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error('Storage set error:', e);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (e) {
      console.error('Storage remove error:', e);
      return false;
    }
  },

  // Specific getters
  getEmployees() {
    return this.get(STORAGE_KEYS.EMPLOYEES);
  },

  setEmployees(employees) {
    return this.set(STORAGE_KEYS.EMPLOYEES, employees);
  },

  getClinics() {
    return this.get(STORAGE_KEYS.CLINICS);
  },

  setClinics(clinics) {
    return this.set(STORAGE_KEYS.CLINICS, clinics);
  },

  getDepartments() {
    return this.get(STORAGE_KEYS.DEPARTMENTS);
  },

  setDepartments(departments) {
    return this.set(STORAGE_KEYS.DEPARTMENTS, departments);
  },

  getSchedules() {
    return this.get(STORAGE_KEYS.SCHEDULES);
  },

  setSchedules(schedules) {
    return this.set(STORAGE_KEYS.SCHEDULES, schedules);
  },

  getTimesheets() {
    return this.get(STORAGE_KEYS.TIMESHEETS);
  },

  setTimesheets(timesheets) {
    return this.set(STORAGE_KEYS.TIMESHEETS, timesheets);
  },

  getLeaveRequests() {
    return this.get(STORAGE_KEYS.LEAVE_REQUESTS);
  },

  setLeaveRequests(requests) {
    return this.set(STORAGE_KEYS.LEAVE_REQUESTS, requests);
  },

  getLeaveBalances() {
    return this.get(STORAGE_KEYS.LEAVE_BALANCES);
  },

  setLeaveBalances(balances) {
    return this.set(STORAGE_KEYS.LEAVE_BALANCES, balances);
  },

  getOvertimeRequests() {
    return this.get(STORAGE_KEYS.OVERTIME_REQUESTS);
  },

  setOvertimeRequests(requests) {
    return this.set(STORAGE_KEYS.OVERTIME_REQUESTS, requests);
  },

  getPayrollRuns() {
    return this.get(STORAGE_KEYS.PAYROLL_RUNS);
  },

  setPayrollRuns(runs) {
    return this.set(STORAGE_KEYS.PAYROLL_RUNS, runs);
  },

  getPayrollEntries() {
    return this.get(STORAGE_KEYS.PAYROLL_ENTRIES);
  },

  setPayrollEntries(entries) {
    return this.set(STORAGE_KEYS.PAYROLL_ENTRIES, entries);
  },

  getAuditLogs() {
    return this.get(STORAGE_KEYS.AUDIT_LOGS);
  },

  setAuditLogs(logs) {
    return this.set(STORAGE_KEYS.AUDIT_LOGS, logs);
  },

  getUsers() {
    return this.get(STORAGE_KEYS.USERS);
  },

  setUsers(users) {
    return this.set(STORAGE_KEYS.USERS, users);
  },

  getSettings() {
    return this.get(STORAGE_KEYS.SETTINGS);
  },

  setSettings(settings) {
    return this.set(STORAGE_KEYS.SETTINGS, settings);
  },

  getCurrentUser() {
    return this.get(STORAGE_KEYS.CURRENT_USER);
  },

  setCurrentUser(user) {
    return this.set(STORAGE_KEYS.CURRENT_USER, user);
  },

  // Clear all data
  clearAll() {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  },

  // Initialize with default data if empty
  initialize(initialData) {
    if (!this.getEmployees()) {
      this.setEmployees(initialData.employees);
    }
    if (!this.getClinics()) {
      this.setClinics(initialData.clinics);
    }
    if (!this.getDepartments()) {
      this.setDepartments(initialData.departments);
    }
    if (!this.getSchedules()) {
      this.setSchedules(initialData.schedules);
    }
    if (!this.getTimesheets()) {
      this.setTimesheets(initialData.timesheets);
    }
    if (!this.getLeaveRequests()) {
      this.setLeaveRequests(initialData.leaveRequests);
    }
    if (!this.getLeaveBalances()) {
      this.setLeaveBalances(initialData.leaveBalances);
    }
    if (!this.getOvertimeRequests()) {
      this.setOvertimeRequests(initialData.overtimeRequests);
    }
    if (!this.getPayrollRuns()) {
      this.setPayrollRuns(initialData.payrollRuns);
    }
    if (!this.getPayrollEntries()) {
      this.setPayrollEntries(initialData.payrollEntries);
    }
    if (!this.getAuditLogs()) {
      this.setAuditLogs(initialData.auditLogs);
    }
    if (!this.getUsers()) {
      this.setUsers(initialData.users);
    }
    if (!this.getSettings()) {
      this.setSettings({
        payPeriodType: 'biweekly',
        overtimeRate: 1.5,
        doubleTimeRate: 2.0,
        maxOvertimeHoursPerWeek: 40,
        workDayHours: 8
      });
    }
  }
};

export default storage;

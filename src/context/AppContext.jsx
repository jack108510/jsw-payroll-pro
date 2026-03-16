import React, { createContext, useContext, useState, useEffect } from 'react';
import storage from '../utils/storage';
import {
  initialEmployees,
  initialClinics,
  initialDepartments,
  initialSchedules,
  initialTimesheets,
  initialLeaveRequests,
  initialLeaveBalances,
  initialOvertimeRequests,
  initialPayrollRuns,
  initialPayrollEntries,
  initialAuditLogs,
  initialUsers
} from '../data/initialData';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [clinics, setClinics] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [timesheets, setTimesheets] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const [overtimeRequests, setOvertimeRequests] = useState([]);
  const [payrollRuns, setPayrollRuns] = useState([]);
  const [payrollEntries, setPayrollEntries] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [settings, setSettings] = useState({});
  const [notifications, setNotifications] = useState([]);

  // Initialize data
  useEffect(() => {
    const initializeData = () => {
      storage.initialize({
        employees: initialEmployees,
        clinics: initialClinics,
        departments: initialDepartments,
        schedules: initialSchedules,
        timesheets: initialTimesheets,
        leaveRequests: initialLeaveRequests,
        leaveBalances: initialLeaveBalances,
        overtimeRequests: initialOvertimeRequests,
        payrollRuns: initialPayrollRuns,
        payrollEntries: initialPayrollEntries,
        auditLogs: initialAuditLogs,
        users: initialUsers
      });

      setEmployees(storage.getEmployees() || []);
      setClinics(storage.getClinics() || []);
      setDepartments(storage.getDepartments() || []);
      setSchedules(storage.getSchedules() || []);
      setTimesheets(storage.getTimesheets() || []);
      setLeaveRequests(storage.getLeaveRequests() || []);
      setLeaveBalances(storage.getLeaveBalances() || []);
      setOvertimeRequests(storage.getOvertimeRequests() || []);
      setPayrollRuns(storage.getPayrollRuns() || []);
      setPayrollEntries(storage.getPayrollEntries() || []);
      setAuditLogs(storage.getAuditLogs() || []);
      setSettings(storage.getSettings() || {});

      // Check for logged in user
      const savedUser = storage.getCurrentUser();
      if (savedUser) {
        setCurrentUser(savedUser);
      }

      setIsLoading(false);
    };

    initializeData();
  }, []);

  // Save to storage when data changes
  useEffect(() => {
    if (!isLoading) {
      storage.setEmployees(employees);
    }
  }, [employees, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setSchedules(schedules);
    }
  }, [schedules, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setTimesheets(timesheets);
    }
  }, [timesheets, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setLeaveRequests(leaveRequests);
    }
  }, [leaveRequests, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setLeaveBalances(leaveBalances);
    }
  }, [leaveBalances, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setOvertimeRequests(overtimeRequests);
    }
  }, [overtimeRequests, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setPayrollRuns(payrollRuns);
    }
  }, [payrollRuns, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setPayrollEntries(payrollEntries);
    }
  }, [payrollEntries, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      storage.setAuditLogs(auditLogs);
    }
  }, [auditLogs, isLoading]);

  // Login
  const login = (username, password) => {
    const users = storage.getUsers() || initialUsers;
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
      const employee = employees.find(e => e.id === user.employeeId);
      const userData = {
        ...user,
        employee: employee ? {
          id: employee.id,
          firstName: employee.firstName,
          lastName: employee.lastName,
          email: employee.email,
          department: employee.department,
          jobTitle: employee.jobTitle
        } : null
      };
      
      setCurrentUser(userData);
      storage.setCurrentUser(userData);
      
      // Log the login
      addAuditLog({
        action: 'LOGIN',
        entityType: 'user',
        entityId: user.id,
        newValue: { username: user.username }
      });
      
      return { success: true };
    }
    
    return { success: false, error: 'Invalid username or password' };
  };

  // Logout
  const logout = () => {
    if (currentUser) {
      addAuditLog({
        action: 'LOGOUT',
        entityType: 'user',
        entityId: currentUser.id,
        oldValue: { username: currentUser.username }
      });
    }
    setCurrentUser(null);
    storage.remove('jsw_payroll_current_user');
  };

  // Add audit log
  const addAuditLog = (entry) => {
    const log = {
      id: `AL${Date.now()}`,
      timestamp: new Date().toISOString(),
      userId: currentUser?.employeeId || 'SYSTEM',
      ...entry
    };
    setAuditLogs(prev => [log, ...prev]);
  };

  // Add notification
  const addNotification = (message, type = 'info') => {
    const notification = {
      id: `NOTIF${Date.now()}`,
      message,
      type,
      timestamp: new Date().toISOString()
    };
    setNotifications(prev => [notification, ...prev]);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notification.id));
    }, 5000);
  };

  // Employee operations
  const addEmployee = (employee) => {
    const newEmployee = {
      ...employee,
      id: `EMP${String(employees.length + 1).padStart(3, '0')}`
    };
    setEmployees(prev => [...prev, newEmployee]);
    
    // Add default leave balances
    const newBalances = [
      { employeeId: newEmployee.id, leaveType: 'pto', year: new Date().getFullYear(), totalAccrued: 0, totalUsed: 0, totalPending: 0, carryover: 0 },
      { employeeId: newEmployee.id, leaveType: 'sick', year: new Date().getFullYear(), totalAccrued: 0, totalUsed: 0, totalPending: 0, carryover: 0 }
    ];
    setLeaveBalances(prev => [...prev, ...newBalances]);
    
    addAuditLog({
      action: 'CREATE',
      entityType: 'employee',
      entityId: newEmployee.id,
      newValue: { name: `${employee.firstName} ${employee.lastName}` }
    });
    
    addNotification('Employee added successfully', 'success');
    return newEmployee;
  };

  const updateEmployee = (id, updates) => {
    setEmployees(prev => prev.map(e => {
      if (e.id === id) {
        addAuditLog({
          action: 'UPDATE',
          entityType: 'employee',
          entityId: id,
          oldValue: { ...e },
          newValue: { ...e, ...updates }
        });
        return { ...e, ...updates };
      }
      return e;
    }));
    addNotification('Employee updated successfully', 'success');
  };

  const deleteEmployee = (id) => {
    setEmployees(prev => prev.filter(e => e.id !== id));
    addAuditLog({
      action: 'DELETE',
      entityType: 'employee',
      entityId: id
    });
    addNotification('Employee deactivated', 'success');
  };

  // Schedule operations
  const addSchedule = (schedule) => {
    const newSchedule = {
      ...schedule,
      id: `SCH${String(schedules.length + 1).padStart(3, '0')}`
    };
    setSchedules(prev => [...prev, newSchedule]);
    addAuditLog({
      action: 'CREATE',
      entityType: 'schedule',
      entityId: newSchedule.id,
      newValue: { employeeId: schedule.employeeId, date: schedule.scheduleDate }
    });
    return newSchedule;
  };

  const updateSchedule = (id, updates) => {
    setSchedules(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    addAuditLog({
      action: 'UPDATE',
      entityType: 'schedule',
      entityId: id,
      newValue: updates
    });
  };

  // Timesheet operations
  const addTimesheet = (timesheet) => {
    const newTimesheet = {
      ...timesheet,
      id: `TS${String(timesheets.length + 1).padStart(3, '0')}`
    };
    setTimesheets(prev => [...prev, newTimesheet]);
    addAuditLog({
      action: 'CREATE',
      entityType: 'timesheet',
      entityId: newTimesheet.id,
      newValue: { employeeId: timesheet.employeeId, date: timesheet.timesheetDate }
    });
    return newTimesheet;
  };

  const updateTimesheet = (id, updates) => {
    setTimesheets(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    addAuditLog({
      action: 'UPDATE',
      entityType: 'timesheet',
      entityId: id,
      newValue: updates
    });
  };

  const clockIn = (employeeId) => {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date().toISOString();
    
    // Check if already clocked in today
    const existing = timesheets.find(t => 
      t.employeeId === employeeId && 
      t.timesheetDate === today &&
      t.status === 'draft'
    );
    
    if (existing) {
      return { success: false, error: 'Already clocked in' };
    }
    
    const timesheet = addTimesheet({
      employeeId,
      timesheetDate: today,
      clockIn: now,
      clockOut: null,
      breakMinutes: 0,
      totalHours: null,
      overtimeHours: 0,
      regularHours: 0,
      status: 'draft'
    });
    
    addNotification('Clocked in successfully', 'success');
    return { success: true, timesheet };
  };

  const clockOut = (employeeId) => {
    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    
    const timesheet = timesheets.find(t => 
      t.employeeId === employeeId && 
      t.timesheetDate === today &&
      t.status === 'draft'
    );
    
    if (!timesheet) {
      return { success: false, error: 'Not clocked in' };
    }
    
    const clockOutTime = now.toISOString();
    const clockInTime = new Date(timesheet.clockIn);
    const totalMinutes = (now - clockInTime) / 1000 / 60 - timesheet.breakMinutes;
    const totalHours = Math.max(0, totalMinutes / 60);
    const overtimeHours = totalHours > 40 ? totalHours - 40 : 0;
    const regularHours = totalHours - overtimeHours;
    
    updateTimesheet(timesheet.id, {
      clockOut: clockOutTime,
      totalHours: parseFloat(totalHours.toFixed(2)),
      overtimeHours: parseFloat(overtimeHours.toFixed(2)),
      regularHours: parseFloat(regularHours.toFixed(2))
    });
    
    addNotification('Clocked out successfully', 'success');
    return { success: true };
  };

  // Leave request operations
  const addLeaveRequest = (request) => {
    const newRequest = {
      ...request,
      id: `LR${String(leaveRequests.length + 1).padStart(3, '0')}`
    };
    setLeaveRequests(prev => [...prev, newRequest]);
    addAuditLog({
      action: 'CREATE',
      entityType: 'leave_request',
      entityId: newRequest.id,
      newValue: { employeeId: request.employeeId, type: request.leaveType }
    });
    addNotification('Leave request submitted', 'success');
    return newRequest;
  };

  const updateLeaveRequest = (id, updates) => {
    setLeaveRequests(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
    addAuditLog({
      action: 'UPDATE',
      entityType: 'leave_request',
      entityId: id,
      newValue: updates
    });
  };

  const approveLeaveRequest = (id, approverId, notes) => {
    updateLeaveRequest(id, {
      status: 'approved',
      approverId,
      approverNotes: notes,
      approvedAt: new Date().toISOString()
    });
    addNotification('Leave request approved', 'success');
  };

  const rejectLeaveRequest = (id, approverId, notes) => {
    updateLeaveRequest(id, {
      status: 'rejected',
      approverId,
      approverNotes: notes,
      approvedAt: new Date().toISOString()
    });
    addNotification('Leave request rejected', 'success');
  };

  // Overtime request operations
  const addOvertimeRequest = (request) => {
    const newRequest = {
      ...request,
      id: `OT${String(overtimeRequests.length + 1).padStart(3, '0')}`
    };
    setOvertimeRequests(prev => [...prev, newRequest]);
    addAuditLog({
      action: 'CREATE',
      entityType: 'overtime_request',
      entityId: newRequest.id,
      newValue: { employeeId: request.employeeId, hours: request.totalHours }
    });
    addNotification('Overtime request submitted', 'success');
    return newRequest;
  };

  const updateOvertimeRequest = (id, updates) => {
    setOvertimeRequests(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r));
  };

  const approveOvertimeRequest = (id, approverId, notes) => {
    updateOvertimeRequest(id, {
      status: 'approved',
      approverId,
      approvalDate: new Date().toISOString(),
      approverNotes: notes
    });
    addNotification('Overtime request approved', 'success');
  };

  const rejectOvertimeRequest = (id, approverId, notes) => {
    updateOvertimeRequest(id, {
      status: 'rejected',
      approverId,
      approvalDate: new Date().toISOString(),
      approverNotes: notes
    });
    addNotification('Overtime request rejected', 'success');
  };

  // Payroll operations
  const processPayroll = (payPeriodStart, payPeriodEnd) => {
    const runId = `PR${String(payrollRuns.length + 1).padStart(3, '0')}`;
    const entries = [];
    
    employees.filter(e => e.status === 'active').forEach(employee => {
      // Get timesheets for period
      const periodTimesheets = timesheets.filter(t => 
        t.employeeId === employee.id &&
        t.timesheetDate >= payPeriodStart &&
        t.timesheetDate <= payPeriodEnd &&
        t.status === 'approved'
      );
      
      let regularHours = 0;
      let overtimeHours = 0;
      
      periodTimesheets.forEach(ts => {
        regularHours += ts.regularHours || 0;
        overtimeHours += ts.overtimeHours || 0;
      });
      
      const hourlyRate = employee.hourlyRate || (employee.salary / 2080);
      const overtimeRate = hourlyRate * (settings.overtimeRate || 1.5);
      
      const regularPay = regularHours * hourlyRate;
      const overtimePay = overtimeHours * overtimeRate;
      const grossPay = regularPay + overtimePay;
      
      // Calculate taxes (simplified)
      const annualGross = grossPay * 26; // Assuming bi-weekly
      const federalTax = (annualGross * 0.22) / 26; // Simplified 22% bracket
      const stateTax = 0; // Texas
      const socialSecurity = grossPay * 0.062;
      const medicare = grossPay * 0.0145;
      const healthInsurance = employee.employeeType === 'full_time' ? 250 : 0;
      const retirement = grossPay * 0.06;
      
      const totalDeductions = federalTax + stateTax + socialSecurity + medicare + healthInsurance + retirement;
      const netPay = grossPay - totalDeductions;
      
      const entry = {
        id: `PE${String(payrollEntries.length + entries.length + 1).padStart(3, '0')}`,
        payrollRunId: runId,
        employeeId: employee.id,
        payPeriodStart,
        payPeriodEnd,
        regularHours,
        overtimeHours,
        holidayHours: 0,
        hourlyRate,
        salary: employee.salary,
        grossPay: parseFloat(grossPay.toFixed(2)),
        federalTax: parseFloat(federalTax.toFixed(2)),
        stateTax: parseFloat(stateTax.toFixed(2)),
        socialSecurity: parseFloat(socialSecurity.toFixed(2)),
        medicare: parseFloat(medicare.toFixed(2)),
        healthInsurance: parseFloat(healthInsurance.toFixed(2)),
        retirement401k: parseFloat(retirement.toFixed(2)),
        otherDeductions: 0,
        totalDeductions: parseFloat(totalDeductions.toFixed(2)),
        netPay: parseFloat(netPay.toFixed(2))
      };
      
      entries.push(entry);
    });
    
    const totalGross = entries.reduce((sum, e) => sum + e.grossPay, 0);
    const totalDeductions = entries.reduce((sum, e) => sum + e.totalDeductions, 0);
    const totalNet = entries.reduce((sum, e) => sum + e.netPay, 0);
    
    const run = {
      id: runId,
      payPeriodStart,
      payPeriodEnd,
      runDate: new Date().toISOString().split('T')[0],
      status: 'completed',
      totalGrossPay: parseFloat(totalGross.toFixed(2)),
      totalNetPay: parseFloat(totalNet.toFixed(2)),
      totalDeductions: parseFloat(totalDeductions.toFixed(2)),
      employeeCount: entries.length
    };
    
    setPayrollRuns(prev => [run, ...prev]);
    setPayrollEntries(prev => [...entries, ...prev]);
    
    addAuditLog({
      action: 'PROCESS',
      entityType: 'payroll_run',
      entityId: runId,
      newValue: { periodStart: payPeriodStart, periodEnd: payPeriodEnd, employeeCount: entries.length }
    });
    
    addNotification(`Payroll processed for ${entries.length} employees`, 'success');
    return run;
  };

  const value = {
    // State
    isLoading,
    currentUser,
    employees,
    clinics,
    departments,
    schedules,
    timesheets,
    leaveRequests,
    leaveBalances,
    overtimeRequests,
    payrollRuns,
    payrollEntries,
    auditLogs,
    settings,
    notifications,
    
    // Auth
    login,
    logout,
    
    // Employee operations
    addEmployee,
    updateEmployee,
    deleteEmployee,
    
    // Schedule operations
    addSchedule,
    updateSchedule,
    
    // Timesheet operations
    addTimesheet,
    updateTimesheet,
    clockIn,
    clockOut,
    
    // Leave operations
    addLeaveRequest,
    updateLeaveRequest,
    approveLeaveRequest,
    rejectLeaveRequest,
    
    // Overtime operations
    addOvertimeRequest,
    updateOvertimeRequest,
    approveOvertimeRequest,
    rejectOvertimeRequest,
    
    // Payroll operations
    processPayroll,
    
    // Audit
    addAuditLog,
    
    // Notifications
    addNotification
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

export default AppContext;

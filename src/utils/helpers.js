// Utility functions for JSW Payroll Pro
import { format, parseISO, differenceInHours, differenceInMinutes, isToday, isSameDay, startOfWeek, endOfWeek, eachDayOfInterval, isWithinInterval } from 'date-fns';

// Generate unique ID
export const generateId = (prefix = 'ID') => {
  const timestamp = Date.now().toString(36).slice(-4);
  const random = Math.random().toString(36).slice(2, 6);
  return `${prefix}${timestamp}${random}`.toUpperCase();
};

// Format currency
export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

// Format date
export const formatDate = (date, formatStr = 'MMM d, yyyy') => {
  if (!date) return '';
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr);
};

// Format time
export const formatTime = (time) => {
  if (!time) return '';
  return time;
};

// Format phone
export const formatPhone = (phone) => {
  if (!phone) return '';
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
};

// Calculate hours between times
export const calculateHours = (startTime, endTime) => {
  if (!startTime || !endTime) return 0;
  
  const [startHour, startMin] = startTime.split(':').map(Number);
  const [endHour, endMin] = endTime.split(':').map(Number);
  
  let hours = endHour - startHour;
  let minutes = endMin - startMin;
  
  if (minutes < 0) {
    hours -= 1;
    minutes += 60;
  }
  
  return hours + (minutes / 60);
};

// Calculate timesheet hours from clock in/out
export const calculateTimesheetHours = (clockIn, clockOut, breakMinutes) => {
  if (!clockIn || !clockOut) return 0;
  
  const start = new Date(clockIn);
  const end = new Date(clockOut);
  
  let totalMinutes = differenceInMinutes(end, start);
  totalMinutes -= breakMinutes || 0;
  
  return Math.max(0, totalMinutes / 60);
};

// Calculate overtime
export const calculateOvertime = (totalHours, regularThreshold = 40) => {
  return Math.max(0, totalHours - regularThreshold);
};

// Calculate regular hours
export const calculateRegularHours = (totalHours, regularThreshold = 40) => {
  return Math.min(totalHours, regularThreshold);
};

// Mask SSN
export const maskSSN = (ssn) => {
  if (!ssn) return '';
  return '***-**-' + ssn.slice(-4);
};

// Mask bank account
export const maskBankAccount = (account) => {
  if (!account) return '';
  return '****' + account.slice(-4);
};

// Get initials from name
export const getInitials = (firstName, lastName) => {
  const first = firstName ? firstName.charAt(0).toUpperCase() : '';
  const last = lastName ? lastName.charAt(0).toUpperCase() : '';
  return first + last;
};

// Get full name
export const getFullName = (employee) => {
  if (!employee) return '';
  const parts = [employee.firstName, employee.middleName, employee.lastName].filter(Boolean);
  return parts.join(' ');
};

// Get status badge class
export const getStatusBadgeClass = (status) => {
  const statusMap = {
    active: 'badge-success',
    inactive: 'badge-neutral',
    on_leave: 'badge-warning',
    draft: 'badge-neutral',
    pending: 'badge-warning',
    approved: 'badge-success',
    rejected: 'badge-danger',
    published: 'badge-success',
    cancelled: 'badge-danger',
    completed: 'badge-success',
    processing: 'badge-info',
    posted: 'badge-success'
  };
  return statusMap[status] || 'badge-neutral';
};

// Get employee type name
export const getEmployeeTypeName = (typeId) => {
  const types = {
    full_time: 'Full-time',
    part_time: 'Part-time',
    contract: 'Contract',
    intern: 'Intern'
  };
  return types[typeId] || typeId;
};

// Get leave type name
export const getLeaveTypeName = (typeId) => {
  const types = {
    pto: 'Paid Time Off',
    sick: 'Sick Leave',
    bereavement: 'Bereavement',
    jury_duty: 'Jury Duty',
    fmla: 'FMLA',
    other: 'Other'
  };
  return types[typeId] || typeId;
};

// Get shift type name
export const getShiftTypeName = (typeId) => {
  const types = {
    morning: 'Morning',
    afternoon: 'Afternoon',
    evening: 'Evening',
    night: 'Night',
    custom: 'Custom'
  };
  return types[typeId] || typeId;
};

// Calculate federal tax (simplified)
export const calculateFederalTax = (annualGross) => {
  const brackets = [
    { min: 0, max: 11600, rate: 0.10 },
    { min: 11600, max: 47150, rate: 0.12 },
    { min: 47150, max: 100525, rate: 0.22 },
    { min: 100525, max: 191950, rate: 0.24 },
    { min: 191950, max: 243725, rate: 0.32 },
    { min: 243725, max: 609350, rate: 0.35 },
    { min: 609350, max: Infinity, rate: 0.37 }
  ];

  let tax = 0;
  let remaining = annualGross;

  for (const bracket of brackets) {
    if (remaining <= 0) break;
    const taxableInBracket = Math.min(remaining, bracket.max - bracket.min);
    tax += taxableInBracket * bracket.rate;
    remaining -= taxableInBracket;
  }

  return tax;
};

// Calculate state tax (Texas = 0)
export const calculateStateTax = (gross, stateRate = 0) => {
  return gross * stateRate;
};

// Calculate Social Security
export const calculateSocialSecurity = (gross, ytdWages = 0) => {
  const wageBase = 168600;
  const rate = 0.062;
  const remainingBase = Math.max(0, wageBase - ytdWages);
  const taxableWages = Math.min(gross, remainingBase);
  return taxableWages * rate;
};

// Calculate Medicare
export const calculateMedicare = (gross, ytdWages = 0) => {
  const baseRate = 0.0145;
  const additionalRate = 0.009;
  const threshold = 200000;

  let tax = gross * baseRate;
  
  if (ytdWages + gross > threshold) {
    const additionalWages = Math.min(gross, ytdWages + gross - threshold);
    tax += additionalWages * additionalRate;
  }

  return tax;
};

// Get calendar days for month view
export const getCalendarDays = (date) => {
  const start = new Date(date);
  start.setDate(1);
  
  const startDay = start.getDay();
  start.setDate(start.getDate() - startDay);
  
  const end = new Date(date);
  end.setMonth(end.getMonth() + 1, 0);
  const endDay = end.getDay();
  end.setDate(end.getDate() + (6 - endDay));
  
  return eachDayOfInterval({ start, end });
};

// Check if date is today
export const isTodayDate = (date) => {
  return isToday(date);
};

// Filter data by search term
export const filterBySearch = (data, searchTerm, fields) => {
  if (!searchTerm) return data;
  const term = searchTerm.toLowerCase();
  return data.filter(item => 
    fields.some(field => {
      const value = item[field];
      return value && value.toString().toLowerCase().includes(term);
    })
  );
};

// Sort data
export const sortData = (data, field, direction = 'asc') => {
  return [...data].sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];
    
    if (aVal === bVal) return 0;
    
    const comparison = aVal < bVal ? -1 : 1;
    return direction === 'asc' ? comparison : -comparison;
  });
};

// Paginate data
export const paginateData = (data, page, limit) => {
  const start = (page - 1) * limit;
  const end = start + limit;
  return {
    data: data.slice(start, end),
    total: data.length,
    page,
    limit,
    totalPages: Math.ceil(data.length / limit)
  };
};

// Export to CSV
export const exportToCSV = (data, filename) => {
  if (!data || data.length === 0) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        let cell = row[header];
        if (cell === null || cell === undefined) cell = '';
        cell = cell.toString();
        if (cell.includes(',') || cell.includes('"') || cell.includes('\n')) {
          cell = `"${cell.replace(/"/g, '""')}"`;
        }
        return cell;
      }).join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
};

// Role permissions
export const rolePermissions = {
  admin: {
    canViewAllEmployees: true,
    canEditAllEmployees: true,
    canViewAllPayroll: true,
    canProcessPayroll: true,
    canApproveTimesheets: true,
    canApproveLeave: true,
    canApproveOvertime: true,
    canViewAuditLogs: true,
    canManageSettings: true
  },
  manager: {
    canViewAllEmployees: true,
    canEditDepartmentEmployees: true,
    canViewAllPayroll: false,
    canProcessPayroll: false,
    canApproveTimesheets: true,
    canApproveLeave: true,
    canApproveOvertime: true,
    canViewAuditLogs: false,
    canManageSettings: false
  },
  employee: {
    canViewAllEmployees: false,
    canEditAllEmployees: false,
    canViewAllPayroll: false,
    canProcessPayroll: false,
    canApproveTimesheets: false,
    canApproveLeave: false,
    canApproveOvertime: false,
    canViewAuditLogs: false,
    canManageSettings: false
  }
};

// Check permission
export const hasPermission = (role, permission) => {
  const permissions = rolePermissions[role];
  return permissions ? permissions[permission] : false;
};

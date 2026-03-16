// Initial data for JSW Payroll Pro
import { format, subDays, addDays } from 'date-fns';

const today = new Date();

export const initialEmployees = [
  {
    id: 'EMP001',
    firstName: 'Sarah',
    middleName: 'Marie',
    lastName: 'Johnson',
    email: 'sarah.johnson@jswenterprises.com',
    phone: '(555) 123-4567',
    address: '123 Oak Street, Austin, TX 78701',
    emergencyContact: 'Michael Johnson',
    emergencyPhone: '(555) 987-6543',
    employeeType: 'full_time',
    department: 'Clinical',
    jobTitle: 'Senior Nurse',
    hireDate: '2022-03-15',
    hourlyRate: 35.50,
    salary: null,
    ssn: '***-**-1234',
    bankAccount: '****4521',
    routingNumber: '****8901',
    status: 'active',
    clinicId: 'CLIN001'
  },
  {
    id: 'EMP002',
    firstName: 'James',
    middleName: 'Robert',
    lastName: 'Williams',
    email: 'james.williams@jswenterprises.com',
    phone: '(555) 234-5678',
    address: '456 Maple Ave, Austin, TX 78702',
    emergencyContact: 'Lisa Williams',
    emergencyPhone: '(555) 876-5432',
    employeeType: 'full_time',
    department: 'Clinical',
    jobTitle: 'Medical Assistant',
    hireDate: '2023-01-10',
    hourlyRate: 22.00,
    salary: null,
    ssn: '***-**-5678',
    bankAccount: '****7832',
    routingNumber: '****1234',
    status: 'active',
    clinicId: 'CLIN001'
  },
  {
    id: 'EMP003',
    firstName: 'Emily',
    middleName: 'Anne',
    lastName: 'Chen',
    email: 'emily.chen@jswenterprises.com',
    phone: '(555) 345-6789',
    address: '789 Pine Road, Austin, TX 78703',
    emergencyContact: 'David Chen',
    emergencyPhone: '(555) 765-4321',
    employeeType: 'part_time',
    department: 'Administrative',
    jobTitle: 'Receptionist',
    hireDate: '2023-06-20',
    hourlyRate: 18.50,
    salary: null,
    ssn: '***-**-9012',
    bankAccount: '****3456',
    routingNumber: '****6789',
    status: 'active',
    clinicId: 'CLIN002'
  },
  {
    id: 'EMP004',
    firstName: 'Michael',
    middleName: 'Thomas',
    lastName: 'Brown',
    email: 'michael.brown@jswenterprises.com',
    phone: '(555) 456-7890',
    address: '321 Cedar Lane, Austin, TX 78704',
    emergencyContact: 'Jennifer Brown',
    emergencyPhone: '(555) 654-3210',
    employeeType: 'full_time',
    department: 'Clinical',
    jobTitle: 'Physician',
    hireDate: '2021-09-01',
    hourlyRate: null,
    salary: 145000,
    ssn: '***-**-3456',
    bankAccount: '****9012',
    routingNumber: '****2345',
    status: 'active',
    clinicId: 'CLIN001'
  },
  {
    id: 'EMP005',
    firstName: 'Jessica',
    middleName: 'Lynn',
    lastName: 'Davis',
    email: 'jessica.davis@jswenterprises.com',
    phone: '(555) 567-8901',
    address: '654 Birch Street, Austin, TX 78705',
    emergencyContact: 'Robert Davis',
    emergencyPhone: '(555) 543-2109',
    employeeType: 'full_time',
    department: 'HR',
    jobTitle: 'HR Manager',
    hireDate: '2022-08-15',
    hourlyRate: null,
    salary: 75000,
    ssn: '***-**-7890',
    bankAccount: '****2345',
    routingNumber: '****5678',
    status: 'active',
    clinicId: 'CLIN001'
  },
  {
    id: 'EMP006',
    firstName: 'David',
    middleName: 'Wayne',
    lastName: 'Martinez',
    email: 'david.martinez@jswenterprises.com',
    phone: '(555) 678-9012',
    address: '987 Elm Drive, Austin, TX 78706',
    emergencyContact: 'Maria Martinez',
    emergencyPhone: '(555) 432-1098',
    employeeType: 'contract',
    department: 'IT',
    jobTitle: 'System Administrator',
    hireDate: '2024-01-05',
    hourlyRate: 55.00,
    salary: null,
    ssn: '***-**-2345',
    bankAccount: '****6789',
    routingNumber: '****0123',
    status: 'active',
    clinicId: 'CLIN001'
  }
];

export const initialClinics = [
  { id: 'CLIN001', name: 'JSW Austin Central', address: '100 Main Street, Austin, TX 78701', phone: '(512) 555-0100' },
  { id: 'CLIN002', name: 'JSW Austin North', address: '200 Research Blvd, Austin, TX 78758', phone: '(512) 555-0200' },
  { id: 'CLIN003', name: 'JSW Austin South', address: '300 South Lamar, Austin, TX 78704', phone: '(512) 555-0300' }
];

export const initialDepartments = [
  { id: 'DEPT001', name: 'Clinical', managerId: 'EMP004' },
  { id: 'DEPT002', name: 'Administrative', managerId: 'EMP005' },
  { id: 'DEPT003', name: 'HR', managerId: 'EMP005' },
  { id: 'DEPT004', name: 'IT', managerId: 'EMP006' },
  { id: 'DEPT005', name: 'Finance', managerId: null }
];

export const initialSchedules = [
  {
    id: 'SCH001',
    employeeId: 'EMP001',
    clinicId: 'CLIN001',
    shiftType: 'morning',
    startTime: '07:00',
    endTime: '15:00',
    scheduledHours: 8,
    breakDuration: 30,
    breakPaid: true,
    scheduleDate: format(today, 'yyyy-MM-dd'),
    status: 'published',
    notes: ''
  },
  {
    id: 'SCH002',
    employeeId: 'EMP002',
    clinicId: 'CLIN001',
    shiftType: 'afternoon',
    startTime: '15:00',
    endTime: '23:00',
    scheduledHours: 8,
    breakDuration: 30,
    breakPaid: true,
    scheduleDate: format(today, 'yyyy-MM-dd'),
    status: 'published',
    notes: ''
  },
  {
    id: 'SCH003',
    employeeId: 'EMP003',
    clinicId: 'CLIN002',
    shiftType: 'morning',
    startTime: '08:00',
    endTime: '14:00',
    scheduledHours: 6,
    breakDuration: 30,
    breakPaid: true,
    scheduleDate: format(today, 'yyyy-MM-dd'),
    status: 'published',
    notes: 'Part-time morning shift'
  },
  {
    id: 'SCH004',
    employeeId: 'EMP004',
    clinicId: 'CLIN001',
    shiftType: 'morning',
    startTime: '09:00',
    endTime: '17:00',
    scheduledHours: 8,
    breakDuration: 60,
    breakPaid: true,
    scheduleDate: format(today, 'yyyy-MM-dd'),
    status: 'published',
    notes: ''
  },
  {
    id: 'SCH005',
    employeeId: 'EMP001',
    clinicId: 'CLIN001',
    shiftType: 'morning',
    startTime: '07:00',
    endTime: '15:00',
    scheduledHours: 8,
    breakDuration: 30,
    breakPaid: true,
    scheduleDate: format(addDays(today, 1), 'yyyy-MM-dd'),
    status: 'published',
    notes: ''
  }
];

export const initialTimesheets = [
  {
    id: 'TS001',
    employeeId: 'EMP001',
    timesheetDate: format(subDays(today, 1), 'yyyy-MM-dd'),
    clockIn: `${format(subDays(today, 1), 'yyyy-MM-dd')}T06:55:00`,
    clockOut: `${format(subDays(today, 1), 'yyyy-MM-dd')}T15:05:00`,
    breakMinutes: 30,
    totalHours: 8.17,
    overtimeHours: 0,
    regularHours: 8,
    status: 'approved',
    approverId: 'EMP005',
    approverNotes: 'Approved',
    approvedAt: `${format(subDays(today, 1), 'yyyy-MM-dd')}T16:00:00`
  },
  {
    id: 'TS002',
    employeeId: 'EMP002',
    timesheetDate: format(subDays(today, 1), 'yyyy-MM-dd'),
    clockIn: `${format(subDays(today, 1), 'yyyy-MM-dd')}T14:58:00`,
    clockOut: `${format(subDays(today, 1), 'yyyy-MM-dd')}T23:02:00`,
    breakMinutes: 30,
    totalHours: 8.07,
    overtimeHours: 0,
    regularHours: 8,
    status: 'approved',
    approverId: 'EMP005',
    approverNotes: '',
    approvedAt: `${format(subDays(today, 1), 'yyyy-MM-dd')}T10:00:00`
  },
  {
    id: 'TS003',
    employeeId: 'EMP001',
    timesheetDate: format(today, 'yyyy-MM-dd'),
    clockIn: `${format(today, 'yyyy-MM-dd')}T07:02:00`,
    clockOut: null,
    breakMinutes: 0,
    totalHours: null,
    overtimeHours: 0,
    regularHours: 0,
    status: 'draft',
    approverId: null,
    approverNotes: null,
    approvedAt: null
  }
];

export const initialLeaveRequests = [
  {
    id: 'LR001',
    employeeId: 'EMP001',
    leaveType: 'pto',
    startDate: format(addDays(today, 14), 'yyyy-MM-dd'),
    endDate: format(addDays(today, 18), 'yyyy-MM-dd'),
    totalHours: 40,
    reason: 'Family vacation',
    status: 'pending',
    approverId: null,
    approverNotes: null,
    approvedAt: null
  },
  {
    id: 'LR002',
    employeeId: 'EMP002',
    leaveType: 'sick',
    startDate: format(subDays(today, 3), 'yyyy-MM-dd'),
    endDate: format(subDays(today, 2), 'yyyy-MM-dd'),
    totalHours: 16,
    reason: 'Flu symptoms',
    status: 'approved',
    approverId: 'EMP005',
    approverNotes: 'Get well soon!',
    approvedAt: `${format(subDays(today, 2), 'yyyy-MM-dd')}T09:00:00`
  }
];

export const initialLeaveBalances = [
  { employeeId: 'EMP001', leaveType: 'pto', year: 2026, totalAccrued: 80, totalUsed: 8, totalPending: 40, carryover: 8 },
  { employeeId: 'EMP001', leaveType: 'sick', year: 2026, totalAccrued: 40, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP002', leaveType: 'pto', year: 2026, totalAccrued: 40, totalUsed: 16, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP002', leaveType: 'sick', year: 2026, totalAccrued: 40, totalUsed: 8, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP003', leaveType: 'pto', year: 2026, totalAccrued: 24, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP003', leaveType: 'sick', year: 2026, totalAccrued: 24, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP004', leaveType: 'pto', year: 2026, totalAccrued: 120, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP004', leaveType: 'sick', year: 2026, totalAccrued: 40, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP005', leaveType: 'pto', year: 2026, totalAccrued: 80, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP005', leaveType: 'sick', year: 2026, totalAccrued: 40, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP006', leaveType: 'pto', year: 2026, totalAccrued: 0, totalUsed: 0, totalPending: 0, carryover: 0 },
  { employeeId: 'EMP006', leaveType: 'sick', year: 2026, totalAccrued: 0, totalUsed: 0, totalPending: 0, carryover: 0 }
];

export const initialOvertimeRequests = [
  {
    id: 'OT001',
    employeeId: 'EMP001',
    requesterId: 'EMP001',
    requestDate: format(subDays(today, 1), 'yyyy-MM-dd'),
    startTime: '15:00',
    endTime: '19:00',
    totalHours: 4,
    reason: 'Covering for coworker who called in sick',
    status: 'approved',
    approverId: 'EMP005',
    approvalDate: `${format(subDays(today, 1), 'yyyy-MM-dd')}T14:30:00`,
    approverNotes: 'Approved - thank you for your flexibility!'
  },
  {
    id: 'OT002',
    employeeId: 'EMP002',
    requesterId: 'EMP004',
    requestDate: format(today, 'yyyy-MM-dd'),
    startTime: '23:00',
    endTime: '07:00',
    totalHours: 8,
    reason: 'Emergency coverage needed',
    status: 'pending',
    approverId: null,
    approvalDate: null,
    approverNotes: null
  }
];

export const initialPayrollRuns = [
  {
    id: 'PR001',
    payPeriodStart: format(subDays(today, 14), 'yyyy-MM-dd'),
    payPeriodEnd: format(subDays(today, 7), 'yyyy-MM-dd'),
    runDate: format(subDays(today, 6), 'yyyy-MM-dd'),
    status: 'posted',
    totalGrossPay: 12450.00,
    totalNetPay: 9234.50,
    totalDeductions: 3215.50,
    employeeCount: 6
  },
  {
    id: 'PR002',
    payPeriodStart: format(subDays(today, 7), 'yyyy-MM-dd'),
    payPeriodEnd: format(today, 'yyyy-MM-dd'),
    runDate: format(today, 'yyyy-MM-dd'),
    status: 'processing',
    totalGrossPay: 0,
    totalNetPay: 0,
    totalDeductions: 0,
    employeeCount: 0
  }
];

export const initialPayrollEntries = [
  {
    id: 'PE001',
    payrollRunId: 'PR001',
    employeeId: 'EMP001',
    payPeriodStart: format(subDays(today, 14), 'yyyy-MM-dd'),
    payPeriodEnd: format(subDays(today, 7), 'yyyy-MM-dd'),
    regularHours: 80,
    overtimeHours: 4,
    holidayHours: 0,
    hourlyRate: 35.50,
    grossPay: 3027.50,
    federalTax: 363.30,
    stateTax: 151.38,
    socialSecurity: 187.71,
    medicare: 43.90,
    healthInsurance: 250.00,
    retirement401k: 151.38,
    otherDeductions: 0,
    totalDeductions: 1147.67,
    netPay: 1879.83
  },
  {
    id: 'PE002',
    payrollRunId: 'PR001',
    employeeId: 'EMP002',
    payPeriodStart: format(subDays(today, 14), 'yyyy-MM-dd'),
    payPeriodEnd: format(subDays(today, 7), 'yyyy-MM-dd'),
    regularHours: 80,
    overtimeHours: 0,
    holidayHours: 0,
    hourlyRate: 22.00,
    grossPay: 1760.00,
    federalTax: 211.20,
    stateTax: 88.00,
    socialSecurity: 109.12,
    medicare: 25.52,
    healthInsurance: 150.00,
    retirement401k: 88.00,
    otherDeductions: 0,
    totalDeductions: 671.84,
    netPay: 1088.16
  },
  {
    id: 'PE003',
    payrollRunId: 'PR001',
    employeeId: 'EMP004',
    payPeriodStart: format(subDays(today, 14), 'yyyy-MM-dd'),
    payPeriodEnd: format(subDays(today, 7), 'yyyy-MM-dd'),
    regularHours: 80,
    overtimeHours: 0,
    holidayHours: 0,
    hourlyRate: null,
    salary: 145000,
    grossPay: 5576.92,
    federalTax: 670.43,
    stateTax: 278.85,
    socialSecurity: 345.77,
    medicare: 80.86,
    healthInsurance: 350.00,
    retirement401k: 278.85,
    otherDeductions: 0,
    totalDeductions: 2005.76,
    netPay: 3571.16
  }
];

export const initialAuditLogs = [
  {
    id: 'AL001',
    timestamp: `${format(subDays(today, 1), 'yyyy-MM-dd')}T08:30:00Z`,
    userId: 'EMP005',
    action: 'LOGIN',
    entityType: 'user',
    entityId: 'EMP005',
    oldValue: null,
    newValue: null,
    ipAddress: '192.168.1.100'
  },
  {
    id: 'AL002',
    timestamp: `${format(subDays(today, 1), 'yyyy-MM-dd')}T09:15:00Z`,
    userId: 'EMP005',
    action: 'APPROVE',
    entityType: 'timesheet',
    entityId: 'TS001',
    oldValue: { status: 'pending' },
    newValue: { status: 'approved' },
    ipAddress: '192.168.1.100'
  },
  {
    id: 'AL003',
    timestamp: `${format(subDays(today, 1), 'yyyy-MM-dd')}T14:30:00Z`,
    userId: 'EMP005',
    action: 'APPROVE',
    entityType: 'overtime_request',
    entityId: 'OT001',
    oldValue: { status: 'pending' },
    newValue: { status: 'approved' },
    ipAddress: '192.168.1.100'
  }
];

export const initialUsers = [
  {
    id: 'USR001',
    employeeId: 'EMP005',
    username: 'jessica.davis',
    password: 'admin123',
    role: 'admin',
    email: 'jessica.davis@jswenterprises.com'
  },
  {
    id: 'USR002',
    employeeId: 'EMP004',
    username: 'michael.brown',
    password: 'manager123',
    role: 'manager',
    email: 'michael.brown@jswenterprises.com'
  },
  {
    id: 'USR003',
    employeeId: 'EMP001',
    username: 'sarah.johnson',
    password: 'employee123',
    role: 'employee',
    email: 'sarah.johnson@jswenterprises.com'
  }
];

// Leave Types Configuration
export const leaveTypes = [
  { id: 'pto', name: 'Paid Time Off', accruable: true, maxCarryover: 40 },
  { id: 'sick', name: 'Sick Leave', accruable: true, maxCarryover: 0 },
  { id: 'bereavement', name: 'Bereavement', accruable: false, maxCarryover: 0 },
  { id: 'jury_duty', name: 'Jury Duty', accruable: false, maxCarryover: 0 },
  { id: 'fmla', name: 'FMLA', accruable: false, maxCarryover: 0 },
  { id: 'other', name: 'Other', accruable: false, maxCarryover: 0 }
];

// Shift Types
export const shiftTypes = [
  { id: 'morning', name: 'Morning', color: '#14b8a6' },
  { id: 'afternoon', name: 'Afternoon', color: '#6366f1' },
  { id: 'evening', name: 'Evening', color: '#f59e0b' },
  { id: 'night', name: 'Night', color: '#8b5cf6' },
  { id: 'custom', name: 'Custom', color: '#6b7280' }
];

// Employee Types
export const employeeTypes = [
  { id: 'full_time', name: 'Full-time' },
  { id: 'part_time', name: 'Part-time' },
  { id: 'contract', name: 'Contract' },
  { id: 'intern', name: 'Intern' }
];

// Status options
export const statusOptions = [
  { id: 'active', name: 'Active', color: 'success' },
  { id: 'inactive', name: 'Inactive', color: 'neutral' },
  { id: 'on_leave', name: 'On Leave', color: 'warning' }
];

// Pay Period Types
export const payPeriodTypes = [
  { id: 'weekly', name: 'Weekly' },
  { id: 'biweekly', name: 'Bi-weekly' },
  { id: 'monthly', name: 'Monthly' }
];

// Tax rates (simplified for demo)
export const taxRates = {
  federal: {
    // Simplified 2024 brackets for single filers
    brackets: [
      { min: 0, max: 11600, rate: 0.10 },
      { min: 11600, max: 47150, rate: 0.12 },
      { min: 47150, max: 100525, rate: 0.22 },
      { min: 100525, max: 191950, rate: 0.24 },
      { min: 191950, max: 243725, rate: 0.32 },
      { min: 243725, max: 609350, rate: 0.35 },
      { min: 609350, max: Infinity, rate: 0.37 }
    ]
  },
  state: {
    // Texas has no state income tax
    rate: 0
  },
  socialSecurity: {
    employeeRate: 0.062,
    employerRate: 0.062,
    wageBase: 168600
  },
  medicare: {
    employeeRate: 0.0145,
    employerRate: 0.0145,
    additionalRate: 0.009,
    additionalThreshold: 200000
  },
  futa: {
    rate: 0.006,
    wageBase: 7000
  }
};

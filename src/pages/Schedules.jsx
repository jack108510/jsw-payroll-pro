import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { formatDate, getFullName, getStatusBadgeClass, getShiftTypeName, filterBySearch } from '../utils/helpers';
import { Plus, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, addMonths, subMonths, parseISO, isSameDay } from 'date-fns';
import Modal from '../components/Modal';

const Schedules = () => {
  const { employees, schedules, clinics, addSchedule, updateSchedule, currentUser } = useApp();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState('month');
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [filterEmployee, setFilterEmployee] = useState('all');
  const [filterClinic, setFilterClinic] = useState('all');

  const isAdmin = currentUser?.role === 'admin';
  const isManager = currentUser?.role === 'manager' || isAdmin;

  // Get calendar days
  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    const startDay = start.getDay();
    const endDay = end.getDay();
    
    const startWithPadding = new Date(start);
    startWithPadding.setDate(startWithPadding.getDate() - startDay);
    
    const endWithPadding = new Date(end);
    endWithPadding.setDate(endWithPadding.getDate() + (6 - endDay));
    
    return eachDayOfInterval({ start: startWithPadding, end: endWithPadding });
  }, [currentDate]);

  // Filter schedules
  const filteredSchedules = schedules.filter(s => {
    if (filterEmployee !== 'all' && s.employeeId !== filterEmployee) return false;
    if (filterClinic !== 'all' && s.clinicId !== filterClinic) return false;
    if (s.status === 'cancelled') return false;
    return true;
  });

  const getSchedulesForDay = (day) => {
    const dateStr = format(day, 'yyyy-MM-dd');
    return filteredSchedules.filter(s => s.scheduleDate === dateStr);
  };

  const handlePrevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const handleNextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const handleToday = () => setCurrentDate(new Date());

  const handleDayClick = (day) => {
    if (isManager) {
      setSelectedDate(day);
      setShowModal(true);
    }
  };

  const handleSaveSchedule = (scheduleData) => {
    addSchedule({
      ...scheduleData,
      scheduleDate: format(selectedDate, 'yyyy-MM-dd')
    });
    setShowModal(false);
  };

  const getShiftColor = (shiftType) => {
    const colors = {
      morning: 'var(--teal-500)',
      afternoon: 'var(--primary-500)',
      evening: 'var(--warning)',
      night: '#8b5cf6',
      custom: 'var(--gray-500)'
    };
    return colors[shiftType] || colors.custom;
  };

  return (
    <div className="page-content">
      {/* Header */}
      <div className="flex justify-between items-center" style={{ marginBottom: '24px' }}>
        <div className="flex gap-md items-center">
          <button className="btn btn-ghost" onClick={handlePrevMonth}>
            <ChevronLeft size={20} />
          </button>
          <h2 style={{ minWidth: '200px', textAlign: 'center' }}>
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <button className="btn btn-ghost" onClick={handleNextMonth}>
            <ChevronRight size={20} />
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleToday}>
            Today
          </button>
        </div>
        
        <div className="flex gap-md">
          <select
            className="form-select"
            value={filterEmployee}
            onChange={(e) => setFilterEmployee(e.target.value)}
            style={{ width: '180px' }}
          >
            <option value="all">All Employees</option>
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>{getFullName(emp)}</option>
            ))}
          </select>
          <select
            className="form-select"
            value={filterClinic}
            onChange={(e) => setFilterClinic(e.target.value)}
            style={{ width: '180px' }}
          >
            <option value="all">All Clinics</option>
            {clinics.map(clinic => (
              <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
            ))}
          </select>
          {isManager && (
            <button className="btn btn-primary" onClick={() => { setSelectedDate(new Date()); setShowModal(true); }}>
              <Plus size={18} />
              Add Shift
            </button>
          )}
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="card">
        <div className="calendar-grid">
          {/* Day Headers */}
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="calendar-header">{day}</div>
          ))}
          
          {/* Calendar Days */}
          {calendarDays.map((day, index) => {
            const daySchedules = getSchedulesForDay(day);
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isTodayDate = isToday(day);
            
            return (
              <div
                key={index}
                className={`calendar-day ${!isCurrentMonth ? 'other-month' : ''} ${isTodayDate ? 'today' : ''}`}
                onClick={() => handleDayClick(day)}
                style={{ cursor: isManager ? 'pointer' : 'default' }}
              >
                <div className="calendar-day-number">
                  {format(day, 'd')}
                </div>
                {daySchedules.slice(0, 3).map(schedule => {
                  const emp = employees.find(e => e.id === schedule.employeeId);
                  return (
                    <div
                      key={schedule.id}
                      className={`calendar-event ${schedule.shiftType}`}
                      style={{ backgroundColor: getShiftColor(schedule.shiftType) + '20', color: getShiftColor(schedule.shiftType) }}
                      title={`${getFullName(emp)}: ${schedule.startTime} - ${schedule.endTime}`}
                    >
                      {emp?.firstName?.[0]}. {schedule.startTime}-{schedule.endTime}
                    </div>
                  );
                })}
                {daySchedules.length > 3 && (
                  <div className="text-xs" style={{ color: 'var(--gray-500)' }}>
                    +{daySchedules.length - 3} more
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Schedule Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedDate(null); }}
        title={`Add Schedule - ${selectedDate ? format(selectedDate, 'MMMM d, yyyy') : ''}`}
        size="md"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => { setShowModal(false); setSelectedDate(null); }}>
              Cancel
            </button>
            <button className="btn btn-primary" onClick={() => document.getElementById('scheduleForm').dispatchEvent(new Event('submit', { bubbles: true }))}>
              Create Schedule
            </button>
          </>
        }
      >
        <ScheduleForm
          employees={employees}
          clinics={clinics}
          selectedDate={selectedDate}
          onSave={handleSaveSchedule}
        />
      </Modal>
    </div>
  );
};

const ScheduleForm = ({ employees, clinics, selectedDate, onSave }) => {
  const [formData, setFormData] = useState({
    employeeId: '',
    clinicId: 'CLIN001',
    shiftType: 'morning',
    startTime: '09:00',
    endTime: '17:00',
    scheduledHours: 8,
    breakDuration: 30,
    breakPaid: true,
    status: 'published',
    notes: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleTimeChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    
    // Auto-calculate hours
    if (field === 'startTime' || field === 'endTime') {
      const start = formData.startTime;
      const end = field === 'endTime' ? value : formData.endTime;
      if (start && end) {
        const [startH, startM] = start.split(':').map(Number);
        const [endH, endM] = end.split(':').map(Number);
        let hours = endH - startH;
        let minutes = endM - startM;
        if (minutes < 0) {
          hours -= 1;
          minutes += 60;
        }
        setFormData(prev => ({ ...prev, scheduledHours: Math.max(0, hours + minutes / 60) }));
      }
    }
  };

  return (
    <form id="scheduleForm" onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">Employee *</label>
        <select
          className="form-select"
          value={formData.employeeId}
          onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
          required
        >
          <option value="">Select Employee</option>
          {employees.filter(e => e.status === 'active').map(emp => (
            <option key={emp.id} value={emp.id}>
              {emp.firstName} {emp.lastName}
            </option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Clinic *</label>
        <select
          className="form-select"
          value={formData.clinicId}
          onChange={(e) => setFormData({ ...formData, clinicId: e.target.value })}
        >
          {clinics.map(clinic => (
            <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">Shift Type</label>
        <select
          className="form-select"
          value={formData.shiftType}
          onChange={(e) => {
            const types = {
              morning: { start: '07:00', end: '15:00' },
              afternoon: { start: '15:00', end: '23:00' },
              evening: { start: '11:00', end: '19:00' },
              night: { start: '23:00', end: '07:00' }
            };
            const preset = types[e.target.value];
            setFormData({ 
              ...formData, 
              shiftType: e.target.value,
              ...(preset ? { startTime: preset.start, endTime: preset.end } : {})
            });
          }}
        >
          <option value="morning">Morning (7AM - 3PM)</option>
          <option value="afternoon">Afternoon (3PM - 11PM)</option>
          <option value="evening">Evening (11AM - 7PM)</option>
          <option value="night">Night (11PM - 7AM)</option>
          <option value="custom">Custom</option>
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Start Time</label>
          <input
            type="time"
            className="form-input"
            value={formData.startTime}
            onChange={(e) => handleTimeChange('startTime', e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">End Time</label>
          <input
            type="time"
            className="form-input"
            value={formData.endTime}
            onChange={(e) => handleTimeChange('endTime', e.target.value)}
          />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Scheduled Hours</label>
          <input
            type="number"
            step="0.5"
            className="form-input"
            value={formData.scheduledHours}
            onChange={(e) => setFormData({ ...formData, scheduledHours: parseFloat(e.target.value) })}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Break (minutes)</label>
          <input
            type="number"
            className="form-input"
            value={formData.breakDuration}
            onChange={(e) => setFormData({ ...formData, breakDuration: parseInt(e.target.value) })}
          />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">
          <input
            type="checkbox"
            checked={formData.breakPaid}
            onChange={(e) => setFormData({ ...formData, breakPaid: e.target.checked })}
            style={{ marginRight: '8px' }}
          />
          Paid Break
        </label>
      </div>

      <div className="form-group">
        <label className="form-label">Notes</label>
        <textarea
          className="form-textarea"
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          placeholder="Optional notes..."
        />
      </div>
    </form>
  );
};

export default Schedules;

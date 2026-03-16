import React from 'react';
import { useApp } from '../context/AppContext';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

const Notifications = () => {
  const { notifications } = useApp();

  if (notifications.length === 0) return null;

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={20} />;
      case 'error':
        return <AlertCircle size={20} />;
      default:
        return <Info size={20} />;
    }
  };

  const getClass = (type) => {
    switch (type) {
      case 'success':
        return 'alert-success';
      case 'error':
        return 'alert-danger';
      default:
        return 'alert-info';
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 2000,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        maxWidth: '360px'
      }}
    >
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`alert ${getClass(notification.type)} animate-slideIn`}
          style={{
            marginBottom: 0,
            boxShadow: 'var(--shadow-lg)',
            borderRadius: 'var(--radius-md)'
          }}
        >
          {getIcon(notification.type)}
          <span style={{ flex: 1 }}>{notification.message}</span>
        </div>
      ))}
    </div>
  );
};

export default Notifications;

import React from 'react';

const STATUS_CONFIG = {
  draft:     { label: 'Draft',     color: '#6b7280', bg: '#f3f4f6' },
  submitted: { label: 'Submitted', color: '#d97706', bg: '#fef3c7' },
  published: { label: 'Published', color: '#059669', bg: '#d1fae5' },
  rejected:  { label: 'Rejected',  color: '#dc2626', bg: '#fee2e2' },
};

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '3px 10px',
        borderRadius: '20px',
        fontSize: '0.75rem',
        fontWeight: 600,
        letterSpacing: '0.3px',
        color: config.color,
        backgroundColor: config.bg,
        textTransform: 'capitalize',
      }}
    >
      {config.label}
    </span>
  );
};

export default StatusBadge;

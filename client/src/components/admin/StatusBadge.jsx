import React from 'react';
import Badge from '../ui/Badge';

export const StatusBadge = ({ status, className = '' }) => {
  const config = {
    pending: { tone: 'amber', label: 'Pending Review' },
    verified: { tone: 'green', label: 'Verified' },
    in_progress: { tone: 'blue', label: 'In Progress' },
    resolved: { tone: 'teal', label: 'Resolved' },
    rejected: { tone: 'red', label: 'Rejected' },
  };

  const current = config[status] || { tone: 'gray', label: status || 'Unknown' };

  return (
    <Badge tone={current.tone} size="sm" className={className}>
      {current.label}
    </Badge>
  );
};

export default StatusBadge;

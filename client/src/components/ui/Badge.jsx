import React from 'react';

/**
 * Accessible Badge component. Never conveys meaning through color alone.
 * @param {string} tone - 'green' | 'amber' | 'red' | 'blue' | 'teal' | 'gray'
 */
export const Badge = ({ children, tone = 'gray', size = 'md', className = '' }) => {
  const tones = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-rose-50 text-rose-700 border-rose-200',
    blue: 'bg-sky-50 text-sky-700 border-sky-200',
    teal: 'bg-lagoon-50 text-lagoon-700 border-lagoon-200',
    gray: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full border ${tones[tone] || tones.gray} ${sizes[size] || sizes.md} ${className}`}
    >
      {children}
    </span>
  );
};

export default Badge;

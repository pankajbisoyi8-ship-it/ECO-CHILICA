import React from 'react';

export const Select = React.forwardRef(
  ({ label, error, hint, required, id, options = [], children, className = '', ...props }, ref) => {
    const selectId = id || props.name || Math.random().toString(36).substring(2, 9);
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-slate-700 mb-1.5">
            {label} {required && <span className="text-rose-500">*</span>}
          </label>
        )}
        <select
          ref={ref}
          id={selectId}
          className={`w-full px-3.5 py-2.5 bg-white border rounded-xl text-slate-900 text-sm transition focus:outline-none focus:ring-2 min-h-[44px] ${
            error
              ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-300 focus:border-lagoon-500 focus:ring-lagoon-100'
          } ${className}`}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${selectId}-error` : hint ? `${selectId}-hint` : undefined}
          {...props}
        >
          {options.length > 0
            ? options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))
            : children}
        </select>
        {hint && !error && (
          <p id={`${selectId}-hint`} className="text-xs text-slate-500 mt-1.5">
            {hint}
          </p>
        )}
        {error && (
          <p id={`${selectId}-error`} className="text-xs text-rose-600 font-medium mt-1.5">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
export default Select;

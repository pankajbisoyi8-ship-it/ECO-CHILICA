import React from 'react';
import Spinner from './Spinner';

/**
 * Button component with variants, touch-friendly min dimensions, and loading states.
 * @param {string} variant - 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline'
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {boolean} loading - shows spinner & disables click
 */
export const Button = React.forwardRef(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      className = '',
      type = 'button',
      as: Component = 'button',
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center font-medium rounded-xl transition duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none min-h-[44px]';

    const variants = {
      primary:
        'bg-lagoon-600 text-white hover:bg-lagoon-700 active:bg-lagoon-800 focus:ring-lagoon-500 shadow-sm shadow-lagoon-600/20',
      secondary:
        'bg-ocean-100 text-ocean-900 hover:bg-ocean-200 active:bg-ocean-300 focus:ring-ocean-400',
      outline:
        'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100 focus:ring-lagoon-500 shadow-sm',
      danger:
        'bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 focus:ring-rose-500 shadow-sm shadow-rose-600/20',
      ghost:
        'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 active:bg-slate-200 focus:ring-slate-400',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base',
    };

    return (
      <Component
        ref={ref}
        type={Component === 'button' ? type : undefined}
        disabled={disabled || loading}
        className={`${baseStyles} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
        {...props}
      >
        {loading && <Spinner size="sm" className="mr-2 text-current" />}
        {children}
      </Component>
    );
  }
);

Button.displayName = 'Button';
export default Button;

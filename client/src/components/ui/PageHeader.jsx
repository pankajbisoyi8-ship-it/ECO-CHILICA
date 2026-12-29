import React from 'react';

export const PageHeader = ({ title, subtitle, badge, action, className = '' }) => {
  return (
    <div className={`mb-8 sm:mb-10 ${className}`}>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8">
        <div className="max-w-2xl space-y-3.5">
          {badge && (
            <div className="animate-[heroFadeUp_0.5s_ease-out_0.05s_both]">
              {badge}
            </div>
          )}
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-lagoon-900 via-lagoon-700 to-teal-600 bg-clip-text text-transparent leading-[1.15] animate-[heroFadeUp_0.65s_ease-out_0.16s_both]">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed animate-[heroFadeUp_0.65s_ease-out_0.28s_both]">
              {subtitle}
            </p>
          )}
        </div>
        {action && (
          <div className="shrink-0 animate-[heroFadeUp_0.65s_ease-out_0.38s_both]">
            {action}
          </div>
        )}
      </div>
    </div>
  );
};

export default PageHeader;

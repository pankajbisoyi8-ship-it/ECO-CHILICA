import React from 'react';

export const Card = ({
  children,
  title,
  subtitle,
  image,
  footer,
  onClick,
  className = '',
  imageClassName = 'h-48',
  imagePosition,
}) => {
  const Component = onClick ? 'button' : 'div';
  return (
    <Component
      onClick={onClick}
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col text-left transition ${
        onClick ? 'hover:shadow-md hover:border-slate-300 cursor-pointer active:scale-[0.99]' : ''
      } ${className}`}
    >
      {image && (
        <div className={`w-full overflow-hidden bg-slate-100 ${imageClassName}`}>
          <img
            src={image}
            alt={title || ''}
            style={imagePosition ? { objectPosition: imagePosition } : undefined}
            className="w-full h-full object-cover transition duration-300 hover:scale-105"
            loading="lazy"
          />
        </div>
      )}
      <div className="p-5 flex-1 flex flex-col">
        {(title || subtitle) && (
          <div className="mb-3">
            {title && <h3 className="text-base font-semibold text-slate-900">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
        )}
        <div className="flex-1">{children}</div>
      </div>
      {footer && <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100">{footer}</div>}
    </Component>
  );
};

export default Card;

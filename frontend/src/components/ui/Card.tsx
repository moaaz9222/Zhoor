import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  headerRight?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ title, headerRight, className = '', children, ...props }) => {
  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden ${className}`} {...props}>
      {(title || headerRight) && (
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          {title && <h3 className="text-lg font-semibold text-forest">{title}</h3>}
          {headerRight && <div>{headerRight}</div>}
        </div>
      )}
      <div className="p-5">
        {children}
      </div>
    </div>
  );
};

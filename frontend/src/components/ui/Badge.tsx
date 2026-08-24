import React from 'react';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'sage' | 'forest' | 'leaf';
}

export const Badge: React.FC<BadgeProps> = ({ variant = 'sage', className = '', children, ...props }) => {
  const variants = {
    sage: 'bg-sage bg-opacity-20 text-forest',
    forest: 'bg-forest text-white',
    leaf: 'bg-leaf bg-opacity-20 text-forest',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

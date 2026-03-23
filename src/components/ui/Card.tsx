import React, { HTMLAttributes } from 'react';

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  variant?: 'default' | 'outlined' | 'muted' | 'danger';
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className = '', variant = 'default', title, subtitle, children, ...props }, ref) => {
    
    let variantClasses = '';
    switch (variant) {
      case 'default':
        variantClasses = 'bg-white dark:bg-[#242424] shadow-card border border-transparent';
        break;
      case 'outlined':
        variantClasses = 'bg-transparent border border-warmgray-200 dark:border-warmgray-700';
        break;
      case 'muted':
        variantClasses = 'bg-cream-100 dark:bg-[#1A1A1A] border border-transparent';
        break;
      case 'danger':
        variantClasses = 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 text-red-900 dark:text-red-100';
        break;
    }

    return (
      <div 
        ref={ref}
        className={`rounded-card p-6 ${variantClasses} ${className}`}
        {...props}
      >
        {(title || subtitle) && (
          <div className="mb-4">
            {title && <h3 className="text-lg font-semibold">{title}</h3>}
            {subtitle && <p className="text-sm text-warmgray-500 dark:text-warmgray-400 mt-1">{subtitle}</p>}
          </div>
        )}
        {children}
      </div>
    );
  }
);
Card.displayName = 'Card';

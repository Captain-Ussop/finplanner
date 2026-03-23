import React, { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', isLoading = false, children, disabled, ...props }, ref) => {
    
    const baseClasses = 'inline-flex items-center justify-center rounded-btn font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-forest-500 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none dark:focus:ring-offset-[#1A1A1A]';
    
    let variantClasses = '';
    switch (variant) {
      case 'primary':
        variantClasses = 'bg-forest-600 text-white hover:bg-forest-700 border border-transparent shadow-sm';
        break;
      case 'secondary':
        variantClasses = 'bg-transparent text-forest-700 dark:text-forest-400 hover:bg-forest-50 dark:hover:bg-forest-900/30 border border-forest-600 dark:border-forest-500';
        break;
      case 'ghost':
        variantClasses = 'bg-transparent text-warmgray-700 hover:bg-warmgray-100 dark:text-warmgray-300 dark:hover:bg-warmgray-800 border border-transparent';
        break;
      case 'danger':
        variantClasses = 'bg-expense text-white hover:bg-[#c03f3e] border border-transparent shadow-sm';
        break;
    }

    let sizeClasses = '';
    switch (size) {
      case 'sm':
        sizeClasses = 'px-3 py-1.5 text-sm';
        break;
      case 'md':
        sizeClasses = 'px-4 py-2 text-base';
        break;
      case 'lg':
        sizeClasses = 'px-6 py-3 text-lg';
        break;
    }

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses} ${sizeClasses} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        )}
        {children}
      </button>
    );
  }
);
Button.displayName = 'Button';

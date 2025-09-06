import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-md font-medium transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50',
          'disabled:pointer-events-none disabled:opacity-50',
          variant === 'default' && 'bg-blue-600 hover:bg-blue-700 text-white',
          variant === 'outline' && 'border border-gray-300 hover:bg-gray-50 text-gray-700',
          variant === 'ghost' && 'hover:bg-gray-100 text-gray-700',
          size === 'sm' && 'h-8 px-3 text-sm',
          size === 'md' && 'h-10 px-4',
          size === 'lg' && 'h-12 px-6',
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';

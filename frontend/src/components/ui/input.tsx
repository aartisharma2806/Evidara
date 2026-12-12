import * as React from 'react';
import { cn } from '@/lib/utils';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-9 w-full rounded-md border border-[#D7E0DC] bg-white px-3 py-1.5 text-sm text-[#202C35] transition-colors placeholder:text-[#718096] focus-visible:border-[#347F76] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#347F76]/20 disabled:cursor-not-allowed disabled:opacity-50',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

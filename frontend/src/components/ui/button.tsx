import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#347F76] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-[#347F76] text-white hover:bg-[#2B6B63]',
        dark: 'bg-[#202C35] text-white hover:bg-[#2E3D49]',
        teal: 'bg-[#347F76] text-white hover:bg-[#2B6B63]',
        outline:
          'border border-[#E6EBE8] bg-white text-[#202C35] hover:bg-[#F7F9F8]',
        secondary: 'bg-[#E8F2EF] text-[#245B55] hover:bg-[#D3E7E1]',
        ghost: 'text-[#202C35] hover:bg-[#EFF4F2]',
        destructive: 'bg-[#B91C1C] text-white hover:bg-[#991B1B]',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-5',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

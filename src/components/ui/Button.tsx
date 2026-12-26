import React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-base font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-primary-500 text-on-primary hover:bg-primary-600 focus-visible:ring-primary-500',
        accent:
          'bg-secondary-400 text-primary-900 font-semibold hover:bg-secondary-300 focus-visible:ring-secondary-400',
        secondary:
          'bg-neutral-100 text-neutral-900 border border-neutral-200 hover:bg-neutral-200/80 focus-visible:ring-primary-500',
        outline:
          'border-[1.5px] border-[#0A130D] bg-[var(--paper)] text-[#0A130D] hover:bg-[#E5B22B] focus-visible:ring-primary-500',
        destructive:
          'bg-danger text-on-primary hover:opacity-90 focus-visible:ring-danger',
        ghost:
          'bg-transparent text-neutral-700 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:ring-primary-500',
      },
      size: {
        sm: 'h-9 px-3 text-sm',
        md: 'h-11 sm:h-10 px-4 text-sm',
        lg: 'h-12 sm:h-11 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;
export type ButtonSize = NonNullable<VariantProps<typeof buttonVariants>['size']>;

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  if (asChild) {
    return (
      <Slot
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export { buttonVariants };

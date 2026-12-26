import React from 'react';
import { cn } from '@/lib/utils';

export type BadgeVariant = 'primary' | 'secondary' | 'neutral' | 'success' | 'warning' | 'danger';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: 'bg-primary-100 text-primary-700 border-primary-200',
  secondary: 'bg-secondary-100 text-secondary-800 border-secondary-300',
  neutral: 'bg-neutral-100 text-neutral-700 border-neutral-200',
  success: 'bg-primary-50 text-success border-primary-200',
  warning: 'bg-secondary-50 text-secondary-800 border-secondary-200',
  danger: 'bg-surface text-danger border-danger/30',
};

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

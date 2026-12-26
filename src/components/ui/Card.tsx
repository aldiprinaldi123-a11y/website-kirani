import React from 'react';
import { cn } from '@/lib/utils';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-base border border-neutral-200 bg-surface',
        className
      )}
    >
      {children}
    </div>
  );
}

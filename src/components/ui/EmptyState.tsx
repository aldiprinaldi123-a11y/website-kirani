import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center border-[2px] border-dashed border-[#0A130D]/40 bg-[var(--paper)] px-6 py-12 text-center text-[#0A130D]">
      <div className="mb-3 flex h-12 w-12 items-center justify-center border-[1.5px] border-[#0A130D] bg-[#1F5A36] text-[#E5B22B]">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="font-heading text-lg font-bold text-[#0A130D]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#4A524D]">
        {description}
      </p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

import * as React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  phaseLabel?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  phaseLabel = 'No Records Yet',
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#D7E0DC] bg-white px-6 py-10 text-center">
      <div className="mb-3 rounded-full bg-[#E8F2EF] p-3 text-[#347F76]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <Badge variant="neutral" className="mb-2">
        {phaseLabel}
      </Badge>
      <h3 className="text-base font-semibold text-[#202C35]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-[#718096]">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

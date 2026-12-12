import * as React from 'react';
import { Badge } from '@/components/ui/badge';

export interface PageHeaderProps {
  title: string;
  description: string;
  badgeText?: string;
  actions?: React.ReactNode;
}

export function PageHeader({
  title,
  description,
  badgeText,
  actions,
}: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-4 border-b border-[#E6EBE8] pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-2xl font-semibold tracking-tight text-[#202C35] sm:text-[26px]">
            {title}
          </h1>
          {badgeText ? <Badge variant="teal">{badgeText}</Badge> : null}
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-[#718096]">
          {description}
        </p>
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2.5">{actions}</div>
      ) : null}
    </div>
  );
}

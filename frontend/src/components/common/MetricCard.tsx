import type { LucideIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface MetricCardProps {
  label: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  isDemo?: boolean;
}

export function MetricCard({
  label,
  value,
  subtitle,
  icon: Icon,
  isDemo = false,
}: MetricCardProps) {
  return (
    <div className="rounded-lg border border-[#E6EBE8] bg-white px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium tracking-wide text-[#718096]">
            {label}
          </p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-semibold tracking-tight text-[#202C35]">
              {value}
            </span>
            {isDemo ? <Badge variant="demo">Preview</Badge> : null}
          </div>
        </div>
        <div className="rounded-md bg-[#E8F2EF] p-2 text-[#347F76]">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </div>
      </div>
      <p className="mt-2.5 text-xs text-[#718096]">{subtitle}</p>
    </div>
  );
}

import { Info } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export interface DemoBannerProps {
  title?: string;
  description: string;
}

export function DemoBanner({
  title = 'Sample Scientific Reference View',
  description,
}: DemoBannerProps) {
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[#E6EBE8] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-2.5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#347F76]" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-[#718096]">
          <span className="font-semibold text-[#202C35]">{title}: </span>
          {description}
        </p>
      </div>
      <Badge variant="teal" className="self-start sm:self-center">
        UI Preview · NLP Deferred
      </Badge>
    </div>
  );
}

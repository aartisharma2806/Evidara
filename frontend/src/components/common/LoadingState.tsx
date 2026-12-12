import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export interface LoadingStateProps {
  label?: string;
  rows?: number;
}

export function LoadingState({
  label = 'Checking service status...',
  rows = 3,
}: LoadingStateProps) {
  return (
    <Card aria-busy="true" aria-label={label}>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-5 w-16" />
        </div>
        {Array.from({ length: rows }).map((_, index) => (
          <Skeleton key={index} className="h-3.5 w-full" />
        ))}
        <p className="text-xs text-muted-foreground">{label}</p>
      </CardContent>
    </Card>
  );
}

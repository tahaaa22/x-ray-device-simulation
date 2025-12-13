import { cn } from '@/lib/utils';

interface StatusIndicatorProps {
  label: string;
  status: 'ready' | 'warning' | 'danger' | 'inactive';
  className?: string;
}

export const StatusIndicator = ({ label, status, className }: StatusIndicatorProps) => {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div
        className={cn(
          'status-indicator',
          status === 'ready' && 'status-ready',
          status === 'warning' && 'status-warning',
          status === 'danger' && 'status-danger',
          status === 'inactive' && 'bg-muted'
        )}
      />
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
};

import { useXRay } from '@/contexts/XRayContext';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Info, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

const icons = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  error: XCircle,
};

const colors = {
  info: 'text-status-info',
  success: 'text-status-ready',
  warning: 'text-status-warning',
  error: 'text-status-danger',
};

export const StatusLog = () => {
  const { statusLogs } = useXRay();

  return (
    <div className="medical-panel h-full flex flex-col">
      <div className="medical-panel-header">System Log</div>
      <div className="flex-1 overflow-y-auto status-log space-y-1 min-h-0">
        {statusLogs.map((log) => {
          const Icon = icons[log.type];
          return (
            <div
              key={log.id}
              className="flex items-start gap-2 py-1 animate-fade-in"
            >
              <Icon className={cn('w-3 h-3 mt-0.5 flex-shrink-0', colors[log.type])} />
              <div className="flex-1 min-w-0">
                <span className={cn('text-xs', colors[log.type])}>{log.message}</span>
              </div>
              <span className="text-xs text-muted-foreground/60 flex-shrink-0">
                {format(log.timestamp, 'HH:mm:ss')}
              </span>
            </div>
          );
        })}
        {statusLogs.length === 0 && (
          <div className="text-xs text-muted-foreground text-center py-4">
            No events logged
          </div>
        )}
      </div>
    </div>
  );
};

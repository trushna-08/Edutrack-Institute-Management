import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/lib/utils';

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export function ErrorState({
  title = 'Unable to load data',
  message,
  onRetry,
  retrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-card border border-status-danger-border bg-status-danger-bg/60 px-6 py-10 text-center',
        className,
      )}
    >
      <div
        className="flex h-11 w-11 items-center justify-center rounded-full bg-status-danger-bg text-status-danger-text border border-status-danger-border"
        aria-hidden="true"
      >
        <AlertCircle className="h-5 w-5" />
      </div>
      <div className="max-w-md space-y-1">
        <h3 className="text-base font-semibold text-ink">{title}</h3>
        <p className="text-sm text-ink-secondary">{message}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry} loading={retrying} className="mt-1">
          {!retrying ? <RefreshCw className="h-4 w-4" aria-hidden="true" /> : null}
          Retry
        </Button>
      ) : null}
    </div>
  );
}

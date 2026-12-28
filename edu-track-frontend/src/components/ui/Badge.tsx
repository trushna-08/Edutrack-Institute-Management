import type { HTMLAttributes } from 'react';
import type { DisplayBatchStatus } from '@/lib/types';
import { cn, normalizeBatchStatus } from '@/lib/utils';

export type BadgeTone = 'active' | 'upcoming' | 'completed' | 'unknown' | 'accent' | 'danger';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

const toneClasses: Record<BadgeTone, string> = {
  active:
    'bg-status-active-bg text-status-active-text border-status-active-border',
  upcoming:
    'bg-status-upcoming-bg text-status-upcoming-text border-status-upcoming-border',
  completed:
    'bg-status-completed-bg text-status-completed-text border-status-completed-border',
  unknown:
    'bg-status-unknown-bg text-status-unknown-text border-status-unknown-border',
  accent: 'bg-accent-subtle text-accent border-accent/25',
  danger: 'bg-status-danger-bg text-status-danger-text border-status-danger-border',
};

const dotClasses: Record<BadgeTone, string> = {
  active: 'bg-emerald-600 dark:bg-emerald-400',
  upcoming: 'bg-amber-600 dark:bg-amber-400',
  completed: 'bg-slate-500 dark:bg-slate-400',
  unknown: 'bg-zinc-500 dark:bg-zinc-400',
  accent: 'bg-accent',
  danger: 'bg-red-600 dark:bg-red-400',
};

export function Badge({ tone = 'unknown', className, children, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-badge border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
        toneClasses[tone],
        className,
      )}
      {...props}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', dotClasses[tone])} aria-hidden="true" />
      {children}
    </span>
  );
}

const statusToneMap: Record<DisplayBatchStatus, BadgeTone> = {
  Active: 'active',
  Upcoming: 'upcoming',
  Completed: 'completed',
  Unknown: 'unknown',
};

export function StatusBadge({ status }: { status: string | null | undefined }) {
  const normalized = normalizeBatchStatus(status);
  return <Badge tone={statusToneMap[normalized]}>{normalized}</Badge>;
}

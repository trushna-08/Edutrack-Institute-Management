import { clsx, type ClassValue } from 'clsx';
import type { Batch, DisplayBatchStatus } from './types';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function safeText(value: string | null | undefined, fallback = '—'): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export function normalizeSearch(value: string | null | undefined): string {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

export function normalizeBatchStatus(status: string | null | undefined): DisplayBatchStatus {
  if (typeof status !== 'string') return 'Unknown';
  const trimmed = status.trim();
  if (trimmed === 'Upcoming' || trimmed === 'Active' || trimmed === 'Completed') {
    return trimmed;
  }
  return 'Unknown';
}

const DATE_ONLY_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidIsoDate(value: string): boolean {
  const match = DATE_ONLY_PATTERN.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

export function formatDate(value: string | null | undefined): string {
  if (typeof value !== 'string') return '—';
  const trimmed = value.trim();
  if (!trimmed) return '—';

  const dateOnlyMatch = DATE_ONLY_PATTERN.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const date = new Date(year, month - 1, day);
    if (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day
    ) {
      return new Intl.DateTimeFormat(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(date);
    }
    return '—';
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(parsed);
}

export function getDateSortValue(value: string | null | undefined): number {
  if (typeof value !== 'string') return Number.NEGATIVE_INFINITY;
  const trimmed = value.trim();
  if (!trimmed) return Number.NEGATIVE_INFINITY;

  const dateOnlyMatch = DATE_ONLY_PATTERN.exec(trimmed);
  if (dateOnlyMatch) {
    const time = Date.UTC(
      Number(dateOnlyMatch[1]),
      Number(dateOnlyMatch[2]) - 1,
      Number(dateOnlyMatch[3]),
    );
    return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
  }

  const time = Date.parse(trimmed);
  return Number.isNaN(time) ? Number.NEGATIVE_INFINITY : time;
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function resolveBatchName(
  batchId: string | null | undefined,
  batchMap: Map<string, Batch>,
): string {
  if (typeof batchId !== 'string' || batchId.trim().length === 0) {
    return 'Unassigned';
  }
  const batch = batchMap.get(batchId);
  if (!batch) {
    return 'Unknown batch';
  }
  return safeText(batch.name, 'Unnamed batch');
}

export function getErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

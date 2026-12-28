import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  startIndex: number;
  endIndex: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  onPrevious: () => void;
  onNext: () => void;
  itemLabel?: string;
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  startIndex,
  endIndex,
  hasPreviousPage,
  hasNextPage,
  onPrevious,
  onNext,
  itemLabel = 'results',
}: PaginationProps) {
  if (totalItems === 0) return null;

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col gap-3 border-t border-border px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6"
    >
      <p className="text-sm text-ink-muted tabular-nums">
        Showing <span className="font-medium text-ink">{startIndex}</span>–
        <span className="font-medium text-ink">{endIndex}</span> of{' '}
        <span className="font-medium text-ink">{totalItems}</span> {itemLabel}
      </p>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between gap-2 sm:justify-end">
          <Button
            variant="secondary"
            size="sm"
            onClick={onPrevious}
            disabled={!hasPreviousPage}
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </Button>
          <span className="px-2 text-sm text-ink-secondary tabular-nums whitespace-nowrap">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={onNext}
            disabled={!hasNextPage}
            aria-label="Next page"
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      ) : null}
    </nav>
  );
}

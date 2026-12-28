import { useEffect, useMemo, useState } from 'react';

export const DEFAULT_PAGE_SIZE = 20;

export interface PaginationResult<T> {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  pageItems: T[];
  hasPreviousPage: boolean;
  hasNextPage: boolean;
  setPage: (page: number) => void;
  nextPage: () => void;
  previousPage: () => void;
  resetPage: () => void;
}

/**
 * Reusable client-side pagination hook designed with a server-pagination-ready
 * interface (page, pageSize, totalItems, totalPages, pageItems).
 */
export function usePagination<T>(
  items: readonly T[],
  options?: { pageSize?: number; resetKey?: string | number },
): PaginationResult<T> {
  const pageSize = options?.pageSize ?? DEFAULT_PAGE_SIZE;
  const resetKey = options?.resetKey;
  const [page, setPageState] = useState(1);

  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  useEffect(() => {
    setPageState(1);
  }, [resetKey]);

  useEffect(() => {
    if (page > totalPages) {
      setPageState(totalPages);
    }
  }, [page, totalPages]);

  const safePage = Math.min(Math.max(1, page), totalPages);
  const startIndex = totalItems === 0 ? 0 : (safePage - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const pageItems = useMemo(() => items.slice(startIndex, endIndex), [items, startIndex, endIndex]);

  const setPage = (nextPage: number) => {
    const clamped = Math.min(Math.max(1, nextPage), totalPages);
    setPageState(clamped);
  };

  return {
    page: safePage,
    pageSize,
    totalItems,
    totalPages,
    startIndex: totalItems === 0 ? 0 : startIndex + 1,
    endIndex,
    pageItems,
    hasPreviousPage: safePage > 1,
    hasNextPage: safePage < totalPages,
    setPage,
    nextPage: () => setPage(safePage + 1),
    previousPage: () => setPage(safePage - 1),
    resetPage: () => setPageState(1),
  };
}

import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import type { Batch, Student } from '@/lib/types';

interface LiveQueryOptions {
  refetchInterval?: number | false;
  refetchOnWindowFocus?: boolean;
}

export function useBatchesQuery(options?: LiveQueryOptions) {
  return useQuery({
    queryKey: queryKeys.batches,
    queryFn: ({ signal }) => api.batches.list(signal),
    refetchInterval: options?.refetchInterval,
    refetchOnWindowFocus: options?.refetchOnWindowFocus,
  });
}

export function useStudentsQuery(options?: LiveQueryOptions) {
  return useQuery({
    queryKey: queryKeys.students,
    queryFn: ({ signal }) => api.students.list(signal),
    refetchInterval: options?.refetchInterval,
    refetchOnWindowFocus: options?.refetchOnWindowFocus,
  });
}

export function useStudentsByBatchQuery(batchId: string | undefined, enabled = true) {
  return useQuery({
    queryKey: queryKeys.studentsByBatch(batchId ?? ''),
    queryFn: ({ signal }) => api.students.listByBatch(batchId as string, signal),
    enabled: Boolean(batchId) && enabled,
  });
}

export function useBatchMap(batches: readonly Batch[] | undefined): Map<string, Batch> {
  return useMemo(() => {
    const map = new Map<string, Batch>();
    if (!batches) return map;
    for (const batch of batches) {
      if (batch.id) {
        map.set(batch.id, batch);
      }
    }
    return map;
  }, [batches]);
}

export function useStudentCountsByBatch(students: readonly Student[] | undefined): Map<string, number> {
  return useMemo(() => {
    const counts = new Map<string, number>();
    if (!students) return counts;
    for (const student of students) {
      if (student.batchId) {
        counts.set(student.batchId, (counts.get(student.batchId) ?? 0) + 1);
      }
    }
    return counts;
  }, [students]);
}

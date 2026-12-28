export const queryKeys = {
  batches: ['batches'] as const,
  students: ['students'] as const,
  studentsByBatch: (batchId: string) => ['students', 'batch', batchId] as const,
};

export const BATCH_STATUSES = ['Upcoming', 'Active', 'Completed'] as const;

export type BatchStatus = (typeof BATCH_STATUSES)[number];
export type DisplayBatchStatus = BatchStatus | 'Unknown';

export interface Batch {
  id: string | null;
  name: string | null;
  trainerName: string | null;
  startDate: string | null;
  endDate: string | null;
  totalStudents: number | null;
  status: string | null;
}

export interface CreateBatchPayload {
  name: string;
  trainerName: string;
  startDate: string;
  endDate: string;
  totalStudents: 0;
  status: BatchStatus;
}

export interface Student {
  id: string | null;
  name: string | null;
  email: string | null;
  phone: string | null;
  course: string | null;
  batchId: string | null;
  enrollmentDate: string | null;
}

export interface CreateStudentPayload {
  name: string;
  email: string;
  phone: string;
  course: string;
  batchId: string;
  enrollmentDate: string;
}

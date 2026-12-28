import type { Batch, CreateBatchPayload, CreateStudentPayload, Student } from './types';

const DEFAULT_API_URL = 'http://localhost:8080';

const rawBaseUrl = (import.meta.env.VITE_API_URL ?? DEFAULT_API_URL).trim();
export const API_BASE_URL = (rawBaseUrl || DEFAULT_API_URL).replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status?: number;
  readonly isNetworkError: boolean;

  constructor(message: string, options?: { status?: number; isNetworkError?: boolean }) {
    super(message);
    this.name = 'ApiError';
    this.status = options?.status;
    this.isNetworkError = options?.isNetworkError ?? false;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const headers = new Headers(init.headers);

  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError(
      'Unable to reach the server. Check that the EduTrack backend is running and try again.',
      { isNetworkError: true },
    );
  }

  if (!response.ok) {
    let detail = '';
    try {
      const text = await response.text();
      if (text) {
        try {
          const parsed = JSON.parse(text) as { message?: string; error?: string };
          detail = parsed.message || parsed.error || '';
        } catch {
          detail = text.slice(0, 200);
        }
      }
    } catch {
      detail = '';
    }

    const message = detail
      ? `Request failed (${response.status}): ${detail}`
      : `Request failed with status ${response.status}. Please try again.`;

    throw new ApiError(message, { status: response.status });
  }

  return (await response.json()) as T;
}

function ensureArray<T>(data: unknown, resourceLabel: string): T[] {
  if (!Array.isArray(data)) {
    throw new ApiError(`Unexpected response format while loading ${resourceLabel}.`);
  }
  return data as T[];
}

export const api = {
  batches: {
    list: async (signal?: AbortSignal): Promise<Batch[]> => {
      const data = await request<unknown>('/batches', { signal });
      return ensureArray<Batch>(data, 'batches');
    },
    create: (payload: CreateBatchPayload): Promise<Batch> => {
      const body: CreateBatchPayload = {
        name: payload.name,
        trainerName: payload.trainerName,
        startDate: payload.startDate,
        endDate: payload.endDate,
        totalStudents: 0,
        status: payload.status,
      };
      return request<Batch>('/batches', {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },
  },
  students: {
    list: async (signal?: AbortSignal): Promise<Student[]> => {
      const data = await request<unknown>('/students', { signal });
      return ensureArray<Student>(data, 'students');
    },
    listByBatch: async (batchId: string, signal?: AbortSignal): Promise<Student[]> => {
      const data = await request<unknown>(`/students/batch/${encodeURIComponent(batchId)}`, {
        signal,
      });
      return ensureArray<Student>(data, 'batch students');
    },
    create: (payload: CreateStudentPayload): Promise<Student> => {
      const body: CreateStudentPayload = {
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        course: payload.course,
        batchId: payload.batchId,
        enrollmentDate: payload.enrollmentDate,
      };
      return request<Student>('/students', {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },
  },
};

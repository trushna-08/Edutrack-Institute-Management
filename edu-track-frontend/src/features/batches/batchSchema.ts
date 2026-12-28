import { z } from 'zod';
import { BATCH_STATUSES } from '@/lib/types';
import { isValidIsoDate } from '@/lib/utils';

export const batchFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Batch name is required.')
      .max(120, 'Batch name must be 120 characters or fewer.'),
    trainerName: z
      .string()
      .trim()
      .min(1, 'Trainer name is required.')
      .max(120, 'Trainer name must be 120 characters or fewer.'),
    startDate: z
      .string()
      .trim()
      .min(1, 'Start date is required.')
      .refine(isValidIsoDate, 'Enter a valid start date (YYYY-MM-DD).'),
    endDate: z
      .string()
      .trim()
      .min(1, 'End date is required.')
      .refine(isValidIsoDate, 'Enter a valid end date (YYYY-MM-DD).'),
    status: z.enum(BATCH_STATUSES, {
      errorMap: () => ({ message: 'Select a valid status.' }),
    }),
  })
  .refine(
    (data) => {
      if (!isValidIsoDate(data.startDate) || !isValidIsoDate(data.endDate)) {
        return true;
      }
      return data.endDate >= data.startDate;
    },
    {
      message: 'End date cannot be before start date.',
      path: ['endDate'],
    },
  );

export type BatchFormValues = z.infer<typeof batchFormSchema>;

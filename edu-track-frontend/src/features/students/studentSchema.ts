import { z } from 'zod';
import { isValidIsoDate } from '@/lib/utils';

const PHONE_ALLOWED_CHARS = /^[+\d\s().-]+$/;

export const studentFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Student name is required.')
    .max(120, 'Student name must be 120 characters or fewer.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required.')
    .email('Enter a valid email address.'),
  phone: z
    .string()
    .trim()
    .min(1, 'Phone number is required.')
    .refine((value) => {
      if (!PHONE_ALLOWED_CHARS.test(value)) return false;
      const digits = value.replace(/\D/g, '');
      return digits.length >= 7 && digits.length <= 15;
    }, 'Enter a valid phone number (7–15 digits).'),
  course: z
    .string()
    .trim()
    .min(1, 'Course is required.')
    .max(120, 'Course name must be 120 characters or fewer.'),
  batchId: z.string().trim().min(1, 'Select a batch.'),
  enrollmentDate: z
    .string()
    .trim()
    .min(1, 'Enrollment date is required.')
    .refine(isValidIsoDate, 'Enter a valid enrollment date (YYYY-MM-DD).'),
});

export type StudentFormValues = z.infer<typeof studentFormSchema>;

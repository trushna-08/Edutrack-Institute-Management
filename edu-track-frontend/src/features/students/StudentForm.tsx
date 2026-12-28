import { useEffect, useId, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import type { Batch } from '@/lib/types';
import { getErrorMessage, getTodayIsoDate, safeText } from '@/lib/utils';
import { Button, Input, Modal, Select, useToast } from '@/components/ui';
import { studentFormSchema, type StudentFormValues } from './studentSchema';

interface StudentFormModalProps {
  open: boolean;
  onClose: () => void;
  batches: readonly Batch[];
  preselectedBatchId?: string;
}

export function StudentFormModal({
  open,
  onClose,
  batches,
  preselectedBatchId,
}: StudentFormModalProps) {
  const formId = useId();
  const queryClient = useQueryClient();
  const toast = useToast();

  const batchOptions = useMemo(
    () =>
      batches
        .filter((batch): batch is Batch & { id: string } => Boolean(batch.id))
        .map((batch) => ({
          value: batch.id,
          label: safeText(batch.name, 'Unnamed batch'),
        })),
    [batches],
  );

  const defaultBatchId = preselectedBatchId ?? '';

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      course: '',
      batchId: defaultBatchId,
      enrollmentDate: getTodayIsoDate(),
    },
  });

  // Ensure preselected batch stays synced if modal opens for a different batch.
  useEffect(() => {
    if (open && preselectedBatchId) {
      setValue('batchId', preselectedBatchId, { shouldValidate: false });
    }
  }, [open, preselectedBatchId, setValue]);

  const createStudentMutation = useMutation({
    mutationFn: (values: StudentFormValues) =>
      api.students.create({
        name: values.name,
        email: values.email,
        phone: values.phone,
        course: values.course,
        batchId: values.batchId,
        enrollmentDate: values.enrollmentDate,
      }),
    onSuccess: async (created, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.students }),
        queryClient.invalidateQueries({
          queryKey: queryKeys.studentsByBatch(variables.batchId),
        }),
      ]);
      toast.success('Student added', `"${created.name ?? 'New student'}" has been enrolled.`);
      reset({
        name: '',
        email: '',
        phone: '',
        course: '',
        batchId: defaultBatchId,
        enrollmentDate: getTodayIsoDate(),
      });
      onClose();
    },
    onError: (err) => {
      toast.error('Could not add student', getErrorMessage(err));
    },
  });

  const handleClose = () => {
    if (createStudentMutation.isPending) return;
    onClose();
  };

  const handleDiscard = () => {
    reset({
      name: '',
      email: '',
      phone: '',
      course: '',
      batchId: defaultBatchId,
      enrollmentDate: getTodayIsoDate(),
    });
    onClose();
  };

  const onSubmit = handleSubmit((values) => {
    createStudentMutation.mutate({
      ...values,
      batchId: preselectedBatchId ?? values.batchId,
    });
  });

  const noBatchesAvailable = !preselectedBatchId && batchOptions.length === 0;

  return (
    <Modal
      open={open}
      onClose={handleClose}
      onDiscard={handleDiscard}
      isDirty={isDirty}
      preventClose={createStudentMutation.isPending}
      title="Add student"
      description="Enroll a student into a training batch."
      renderFooter={(requestClose) => (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={requestClose}
            disabled={createStudentMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            loading={createStudentMutation.isPending}
            disabled={noBatchesAvailable}
          >
            {createStudentMutation.isPending ? 'Saving…' : 'Add student'}
          </Button>
        </div>
      )}
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="space-y-5">
        {noBatchesAvailable ? (
          <div className="rounded-control border border-status-upcoming-border bg-status-upcoming-bg px-4 py-3 text-sm text-status-upcoming-text">
            Create a batch first before adding a student.
          </div>
        ) : null}

        <Input
          label="Full name"
          placeholder="e.g. Aarav Patel"
          required
          autoComplete="name"
          error={errors.name?.message}
          disabled={createStudentMutation.isPending}
          {...register('name')}
        />

        <Input
          label="Email address"
          type="email"
          placeholder="e.g. aarav@example.com"
          required
          autoComplete="email"
          error={errors.email?.message}
          disabled={createStudentMutation.isPending}
          {...register('email')}
        />

        <Input
          label="Phone number"
          type="tel"
          placeholder="e.g. +91 98765 43210"
          required
          autoComplete="tel"
          error={errors.phone?.message}
          disabled={createStudentMutation.isPending}
          {...register('phone')}
        />

        <Input
          label="Course"
          placeholder="e.g. Java Spring Boot"
          required
          autoComplete="off"
          error={errors.course?.message}
          disabled={createStudentMutation.isPending}
          {...register('course')}
        />

        <Select
          label="Batch"
          required
          placeholder={preselectedBatchId ? undefined : 'Select a batch'}
          options={batchOptions}
          error={errors.batchId?.message}
          disabled={createStudentMutation.isPending || Boolean(preselectedBatchId) || noBatchesAvailable}
          hint={preselectedBatchId ? 'Preselected from the current batch.' : undefined}
          {...register('batchId')}
        />

        <Input
          label="Enrollment date"
          type="date"
          required
          error={errors.enrollmentDate?.message}
          disabled={createStudentMutation.isPending}
          {...register('enrollmentDate')}
        />
      </form>
    </Modal>
  );
}

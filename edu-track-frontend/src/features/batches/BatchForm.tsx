import { useId } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { BATCH_STATUSES } from '@/lib/types';
import { getErrorMessage } from '@/lib/utils';
import { Button, Input, Modal, Select, useToast } from '@/components/ui';
import { batchFormSchema, type BatchFormValues } from './batchSchema';

interface BatchFormModalProps {
  open: boolean;
  onClose: () => void;
}

const statusOptions = BATCH_STATUSES.map((status) => ({
  value: status,
  label: status,
}));

export function BatchFormModal({ open, onClose }: BatchFormModalProps) {
  const formId = useId();
  const queryClient = useQueryClient();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<BatchFormValues>({
    resolver: zodResolver(batchFormSchema),
    defaultValues: {
      name: '',
      trainerName: '',
      startDate: '',
      endDate: '',
      status: 'Upcoming',
    },
  });

  const createBatchMutation = useMutation({
    mutationFn: (values: BatchFormValues) =>
      api.batches.create({
        name: values.name,
        trainerName: values.trainerName,
        startDate: values.startDate,
        endDate: values.endDate,
        totalStudents: 0,
        status: values.status,
      }),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.batches });
      toast.success('Batch created', `"${created.name ?? 'New batch'}" has been added.`);
      reset();
      onClose();
    },
    onError: (err) => {
      toast.error('Could not create batch', getErrorMessage(err));
    },
  });

  const handleClose = () => {
    if (createBatchMutation.isPending) return;
    onClose();
  };

  const handleDiscard = () => {
    reset();
    onClose();
  };

  const onSubmit = handleSubmit((values) => {
    createBatchMutation.mutate(values);
  });

  return (
    <Modal
      open={open}
      onClose={handleClose}
      onDiscard={handleDiscard}
      isDirty={isDirty}
      preventClose={createBatchMutation.isPending}
      title="New batch"
      description="Create a training batch and assign a trainer and schedule."
      renderFooter={(requestClose) => (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={requestClose}
            disabled={createBatchMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            loading={createBatchMutation.isPending}
          >
            {createBatchMutation.isPending ? 'Saving…' : 'Create batch'}
          </Button>
        </div>
      )}
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="space-y-5">
        <Input
          label="Batch name"
          placeholder="e.g. Full Stack Web — Q1"
          required
          autoComplete="off"
          error={errors.name?.message}
          disabled={createBatchMutation.isPending}
          {...register('name')}
        />

        <Input
          label="Trainer name"
          placeholder="e.g. Priya Sharma"
          required
          autoComplete="name"
          error={errors.trainerName?.message}
          disabled={createBatchMutation.isPending}
          {...register('trainerName')}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Start date"
            type="date"
            required
            error={errors.startDate?.message}
            disabled={createBatchMutation.isPending}
            {...register('startDate')}
          />

          <Input
            label="End date"
            type="date"
            required
            error={errors.endDate?.message}
            disabled={createBatchMutation.isPending}
            {...register('endDate')}
          />
        </div>

        <Select
          label="Status"
          required
          options={statusOptions}
          error={errors.status?.message}
          disabled={createBatchMutation.isPending}
          {...register('status')}
        />
      </form>
    </Modal>
  );
}

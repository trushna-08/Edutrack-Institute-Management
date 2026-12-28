import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, Calendar, Plus, UserCheck, Users } from 'lucide-react';
import { fadeOnly, SPRING } from '@/lib/motion';
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  ErrorState,
  Pagination,
  Skeleton,
  StatusBadge,
  Table,
  TableSkeleton,
  type TableColumn,
} from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  useBatchesQuery,
  useStudentsByBatchQuery,
} from '@/hooks/useBatchesAndStudents';
import { usePagination } from '@/hooks/usePagination';
import type { Student } from '@/lib/types';
import { formatDate, getErrorMessage, safeText } from '@/lib/utils';
import { StudentFormModal } from '@/features/students/StudentForm';

export function BatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  const batchesQuery = useBatchesQuery();

  const batch = useMemo(() => {
    if (!id || !batchesQuery.data) return undefined;
    return batchesQuery.data.find((item) => item.id === id);
  }, [batchesQuery.data, id]);

  const studentsQuery = useStudentsByBatchQuery(batch?.id ?? undefined, Boolean(batch?.id));

  const students = studentsQuery.data ?? [];
  const pagination = usePagination(students, {
    pageSize: 20,
    resetKey: id ?? '',
  });

  const columns: TableColumn<Student>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Student',
        mobilePrimary: true,
        cell: (student) => (
          <span className="font-medium text-ink">{safeText(student.name, 'Unnamed student')}</span>
        ),
      },
      {
        key: 'email',
        header: 'Email',
        cell: (student) => (
          <span className="break-all text-ink-secondary">{safeText(student.email)}</span>
        ),
      },
      {
        key: 'phone',
        header: 'Phone',
        cell: (student) => (
          <span className="whitespace-nowrap tabular-nums text-ink-secondary">
            {safeText(student.phone)}
          </span>
        ),
      },
      {
        key: 'course',
        header: 'Course',
        cell: (student) => safeText(student.course),
      },
      {
        key: 'enrollmentDate',
        header: 'Enrolled',
        cell: (student) => (
          <span className="whitespace-nowrap">{formatDate(student.enrollmentDate)}</span>
        ),
      },
    ],
    [],
  );

  const backLink = (
    <Link
      to="/batches"
      className="inline-flex min-h-touch items-center gap-1.5 rounded-control pr-2 text-sm font-medium text-ink-muted transition-colors duration-fast hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      Back to batches
    </Link>
  );

  if (batchesQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="space-y-3">
          {backLink}
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-5 w-48" />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-24 rounded-card" />
          <Skeleton className="h-24 rounded-card" />
          <Skeleton className="h-24 rounded-card" />
        </div>
        <Card>
          <TableSkeleton rows={5} columns={5} />
        </Card>
      </div>
    );
  }

  if (batchesQuery.isError) {
    return (
      <div className="space-y-6">
        {backLink}
        <ErrorState
          title="Could not load batch details"
          message={getErrorMessage(batchesQuery.error)}
          onRetry={() => batchesQuery.refetch()}
          retrying={batchesQuery.isFetching}
        />
      </div>
    );
  }

  if (!batch || !batch.id) {
    return (
      <div className="space-y-6">
        {backLink}
        <Card>
          <EmptyState
            icon={<Users className="h-6 w-6" />}
            title="Batch not found"
            description="The batch you are looking for does not exist or may have been removed."
            action={
              <Link
                to="/batches"
                className="inline-flex min-h-touch items-center justify-center rounded-control bg-accent px-4 text-sm font-medium text-accent-foreground shadow-card transition-colors duration-fast hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
              >
                View all batches
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const batchName = safeText(batch.name, 'Unnamed batch');

  return (
    <div className="space-y-6">
      <PageHeader
        backLink={backLink}
        title={
          <motion.span
            layoutId={`batch-title-${batch.id}`}
            transition={SPRING}
            className="inline-block"
          >
            {batchName}
          </motion.span>
        }
        badge={<StatusBadge status={batch.status} />}
        description={`Led by ${safeText(batch.trainerName, 'unassigned trainer')}`}
        action={
          <Button onClick={() => setIsAddStudentOpen(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add student
          </Button>
        }
      />

      {/* Metadata grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        <Card padded className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-surface-subtle text-ink-muted">
            <UserCheck className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Trainer</p>
            <p className="mt-1 truncate text-base font-semibold text-ink">
              {safeText(batch.trainerName)}
            </p>
          </div>
        </Card>

        <Card padded className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-surface-subtle text-ink-muted">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">Schedule</p>
            <p className="mt-1 text-base font-semibold text-ink">
              {formatDate(batch.startDate)} – {formatDate(batch.endDate)}
            </p>
          </div>
        </Card>

        <Card padded className="relative flex items-start gap-3.5 overflow-hidden border-accent/35">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[2px] bg-accent/80"
          />
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-accent/30 bg-accent-subtle text-accent">
            <Users className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
              Enrolled students
            </p>
            <p className="mt-1 text-2xl font-bold tracking-[-0.02em] tabular-nums text-ink">
              {studentsQuery.isLoading ? '—' : studentsQuery.isError ? 'N/A' : students.length}
            </p>
          </div>
        </Card>
      </div>

      {/* Students table */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Enrolled students</CardTitle>
            <CardDescription>
              {studentsQuery.isLoading
                ? 'Loading enrolled students…'
                : studentsQuery.isError
                  ? 'Unable to load students for this batch.'
                  : `${students.length} ${students.length === 1 ? 'student' : 'students'} in ${batchName}`}
            </CardDescription>
          </div>
        </CardHeader>

        <AnimatePresence mode="wait" initial={false}>
          {studentsQuery.isLoading ? (
            <motion.div
              key="batch-students-loading"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <TableSkeleton rows={5} columns={5} />
            </motion.div>
          ) : studentsQuery.isError ? (
            <motion.div
              key="batch-students-error"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="p-5 sm:p-6"
            >
              <ErrorState
                title="Could not load batch students"
                message={getErrorMessage(studentsQuery.error)}
                onRetry={() => studentsQuery.refetch()}
                retrying={studentsQuery.isFetching}
              />
            </motion.div>
          ) : students.length === 0 ? (
            <motion.div
              key="batch-students-empty"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <EmptyState
                icon={<Users className="h-6 w-6" />}
                title="No students in this batch"
                description="Add the first student to enroll them directly into this batch."
                action={
                  <Button onClick={() => setIsAddStudentOpen(true)}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add student
                  </Button>
                }
              />
            </motion.div>
          ) : (
            <motion.div
              key="batch-students-ready"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <Table
                data={pagination.pageItems}
                columns={columns}
                getRowKey={(student, idx) => student.id ?? `batch-student-${idx}`}
                caption={`Students enrolled in ${batchName}`}
                pageKey={pagination.page}
              />
              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                totalItems={pagination.totalItems}
                startIndex={pagination.startIndex}
                endIndex={pagination.endIndex}
                hasPreviousPage={pagination.hasPreviousPage}
                hasNextPage={pagination.hasNextPage}
                onPrevious={pagination.previousPage}
                onNext={pagination.nextPage}
                itemLabel="students"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <StudentFormModal
        open={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        batches={batchesQuery.data ?? [batch]}
        preselectedBatchId={batch.id}
      />
    </div>
  );
}

import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, Search, Users, X } from 'lucide-react';
import { fadeOnly } from '@/lib/motion';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  Table,
  TableSkeleton,
  type TableColumn,
} from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  useBatchesQuery,
  useBatchMap,
  useStudentsQuery,
} from '@/hooks/useBatchesAndStudents';
import { usePagination } from '@/hooks/usePagination';
import type { Student } from '@/lib/types';
import {
  formatDate,
  getErrorMessage,
  normalizeSearch,
  resolveBatchName,
  safeText,
} from '@/lib/utils';
import { StudentFormModal } from './StudentForm';

const UNASSIGNED_FILTER = '__unassigned__';

export function StudentsPage() {
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const batchesQuery = useBatchesQuery();
  const studentsQuery = useStudentsQuery();
  const batchMap = useBatchMap(batchesQuery.data);

  const batchFilterOptions = useMemo(() => {
    const options = [{ value: 'All', label: 'All batches' }];
    const batches = batchesQuery.data ?? [];
    for (const batch of batches) {
      if (batch.id) {
        options.push({
          value: batch.id,
          label: safeText(batch.name, 'Unnamed batch'),
        });
      }
    }

    const hasUnassigned = (studentsQuery.data ?? []).some(
      (student) => !student.batchId || !batchMap.has(student.batchId),
    );
    if (hasUnassigned) {
      options.push({ value: UNASSIGNED_FILTER, label: 'Unassigned / Unknown batch' });
    }

    return options;
  }, [batchesQuery.data, studentsQuery.data, batchMap]);

  const filteredStudents = useMemo(() => {
    const items = studentsQuery.data ?? [];
    const term = normalizeSearch(search);

    return items.filter((student) => {
      if (batchFilter === UNASSIGNED_FILTER) {
        if (student.batchId && batchMap.has(student.batchId)) {
          return false;
        }
      } else if (batchFilter !== 'All' && student.batchId !== batchFilter) {
        return false;
      }

      if (!term) return true;
      const nameMatch = normalizeSearch(student.name).includes(term);
      const emailMatch = normalizeSearch(student.email).includes(term);
      const phoneMatch = normalizeSearch(student.phone).includes(term);
      return nameMatch || emailMatch || phoneMatch;
    });
  }, [studentsQuery.data, search, batchFilter, batchMap]);

  const pagination = usePagination(filteredStudents, {
    pageSize: 20,
    resetKey: `${search}|${batchFilter}`,
  });

  const hasFilters = search.trim().length > 0 || batchFilter !== 'All';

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
        mobileFullWidth: true,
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
        key: 'batch',
        header: 'Batch',
        cell: (student) => {
          if (batchesQuery.isLoading) {
            return <span className="text-ink-muted">—</span>;
          }
          const label = resolveBatchName(student.batchId, batchMap);
          if (student.batchId && batchMap.has(student.batchId)) {
            return (
              <Link
                to={`/batches/${encodeURIComponent(student.batchId)}`}
                className="font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
              >
                {label}
              </Link>
            );
          }
          return <span className="text-ink-muted">{label}</span>;
        },
      },
      {
        key: 'enrollmentDate',
        header: 'Enrolled',
        cell: (student) => (
          <span className="whitespace-nowrap">{formatDate(student.enrollmentDate)}</span>
        ),
      },
    ],
    [batchesQuery.isLoading, batchMap],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        description="Search enrolled students and filter by training batch."
        action={
          <Button onClick={() => setIsCreateOpen(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add student
          </Button>
        }
      />

      <Card>
        {/* Filter toolbar */}
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:flex-wrap sm:items-center sm:px-6 lg:flex-nowrap">
          <Input
            type="search"
            aria-label="Search students by name, email, or phone"
            placeholder="Search by name, email, or phone…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            leadingIcon={<Search className="h-4 w-4" />}
            containerClassName="min-w-0 flex-1 sm:min-w-[220px]"
          />

          <Select
            aria-label="Filter students by batch"
            value={batchFilter}
            onChange={(event) => setBatchFilter(event.target.value)}
            options={batchFilterOptions}
            disabled={batchesQuery.isLoading}
            containerClassName="w-full sm:w-56 lg:w-64"
          />

          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                setBatchFilter('All');
              }}
              className="w-full sm:w-auto"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Clear
            </Button>
          ) : null}
        </div>

        {/* Non-blocking warning if batches couldn't load */}
        {batchesQuery.isError && !studentsQuery.isError && !studentsQuery.isLoading ? (
          <div className="flex flex-col gap-2 border-b border-border bg-status-upcoming-bg/60 px-4 py-3 text-sm text-status-upcoming-text sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>Batch names could not be loaded right now.</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => batchesQuery.refetch()}
              loading={batchesQuery.isFetching}
            >
              Retry batches
            </Button>
          </div>
        ) : null}

        {/* Content states with smooth cross-fade and paginated fade */}
        <AnimatePresence mode="wait" initial={false}>
          {studentsQuery.isLoading ? (
            <motion.div
              key="students-loading"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <TableSkeleton rows={6} columns={6} />
            </motion.div>
          ) : studentsQuery.isError ? (
            <motion.div
              key="students-error"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="p-5 sm:p-6"
            >
              <ErrorState
                title="Could not load students"
                message={getErrorMessage(studentsQuery.error)}
                onRetry={() => studentsQuery.refetch()}
                retrying={studentsQuery.isFetching}
              />
            </motion.div>
          ) : filteredStudents.length === 0 ? (
            <motion.div
              key={hasFilters ? 'students-no-match' : 'students-empty'}
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {hasFilters ? (
                <EmptyState
                  icon={<Search className="h-6 w-6" />}
                  title="No matching students"
                  description="Try adjusting your search query or batch filter."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setSearch('');
                        setBatchFilter('All');
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={<Users className="h-6 w-6" />}
                  title="No students enrolled yet"
                  description="Add your first student to assign them to a batch."
                  action={
                    <Button onClick={() => setIsCreateOpen(true)}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add student
                    </Button>
                  }
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="students-ready"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <Table
                data={pagination.pageItems}
                columns={columns}
                getRowKey={(student, idx) => student.id ?? `student-${idx}`}
                caption="Enrolled students"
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
        open={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        batches={batchesQuery.data ?? []}
      />
    </div>
  );
}

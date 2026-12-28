import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Layers, Plus, Search, X } from 'lucide-react';
import { fadeOnly, SPRING } from '@/lib/motion';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  Select,
  StatusBadge,
  Table,
  TableSkeleton,
  type TableColumn,
} from '@/components/ui';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  useBatchesQuery,
  useStudentCountsByBatch,
  useStudentsQuery,
} from '@/hooks/useBatchesAndStudents';
import { usePagination } from '@/hooks/usePagination';
import type { Batch, DisplayBatchStatus } from '@/lib/types';
import {
  formatDate,
  getErrorMessage,
  normalizeBatchStatus,
  normalizeSearch,
  safeText,
} from '@/lib/utils';
import { BatchFormModal } from './BatchForm';

type StatusFilter = 'All' | DisplayBatchStatus;

const statusFilterOptions: { value: StatusFilter; label: string }[] = [
  { value: 'All', label: 'All statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Upcoming', label: 'Upcoming' },
  { value: 'Completed', label: 'Completed' },
  { value: 'Unknown', label: 'Unknown' },
];

const VALID_FILTERS: readonly StatusFilter[] = ['All', 'Active', 'Upcoming', 'Completed', 'Unknown'];

function parseStatusParam(value: string | null): StatusFilter {
  if (value && VALID_FILTERS.includes(value as StatusFilter)) {
    return value as StatusFilter;
  }
  return 'All';
}

export function BatchesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(() =>
    parseStatusParam(searchParams.get('status')),
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const handleStatusChange = (next: StatusFilter) => {
    setStatusFilter(next);
    const updated = new URLSearchParams(searchParams);
    if (next === 'All') {
      updated.delete('status');
    } else {
      updated.set('status', next);
    }
    setSearchParams(updated, { replace: true });
  };

  const batchesQuery = useBatchesQuery();
  const studentsQuery = useStudentsQuery();
  const studentCounts = useStudentCountsByBatch(studentsQuery.data);

  const filteredBatches = useMemo(() => {
    const items = batchesQuery.data ?? [];
    const term = normalizeSearch(search);

    return items.filter((batch) => {
      if (statusFilter !== 'All' && normalizeBatchStatus(batch.status) !== statusFilter) {
        return false;
      }
      if (!term) return true;
      const nameMatch = normalizeSearch(batch.name).includes(term);
      const trainerMatch = normalizeSearch(batch.trainerName).includes(term);
      return nameMatch || trainerMatch;
    });
  }, [batchesQuery.data, search, statusFilter]);

  const pagination = usePagination(filteredBatches, {
    pageSize: 20,
    resetKey: `${search}|${statusFilter}`,
  });

  const hasFilters = search.trim().length > 0 || statusFilter !== 'All';

  const columns: TableColumn<Batch>[] = useMemo(
    () => [
      {
        key: 'name',
        header: 'Batch',
        mobilePrimary: true,
        cell: (batch) => (
          <motion.span
            layoutId={batch.id ? `batch-title-${batch.id}` : undefined}
            transition={SPRING}
            className="inline-block font-medium text-ink"
          >
            {safeText(batch.name, 'Unnamed batch')}
          </motion.span>
        ),
      },
      {
        key: 'trainer',
        header: 'Trainer',
        cell: (batch) => safeText(batch.trainerName),
      },
      {
        key: 'schedule',
        header: 'Schedule',
        mobileFullWidth: true,
        cell: (batch) => (
          <span className="text-ink-secondary lg:whitespace-nowrap">
            {formatDate(batch.startDate)} – {formatDate(batch.endDate)}
          </span>
        ),
      },
      {
        key: 'students',
        header: 'Students',
        align: 'right',
        cell: (batch) => {
          if (studentsQuery.isLoading) {
            return <span className="text-ink-muted">—</span>;
          }
          if (studentsQuery.isError) {
            return <span className="text-ink-muted">N/A</span>;
          }
          const count = batch.id ? (studentCounts.get(batch.id) ?? 0) : 0;
          return <span className="font-medium tabular-nums text-ink">{count}</span>;
        },
      },
      {
        key: 'status',
        header: 'Status',
        mobileBadge: true,
        cell: (batch) => <StatusBadge status={batch.status} />,
      },
    ],
    [studentCounts, studentsQuery.isError, studentsQuery.isLoading],
  );

  const handleOpenBatch = (batch: Batch) => {
    if (!batch.id) return;
    navigate(`/batches/${encodeURIComponent(batch.id)}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Batches"
        description="View training schedules, trainers, and enrolled student counts."
        action={
          <Button onClick={() => setIsCreateOpen(true)} className="w-full sm:w-auto">
            <Plus className="h-4 w-4" aria-hidden="true" />
            New batch
          </Button>
        }
      />

      <Card>
        {/* Filter toolbar */}
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:flex-wrap sm:items-center sm:px-6 lg:flex-nowrap">
          <Input
            type="search"
            aria-label="Search batches by name or trainer"
            placeholder="Search by batch name or trainer…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            leadingIcon={<Search className="h-4 w-4" />}
            containerClassName="min-w-0 flex-1 sm:min-w-[220px]"
          />

          <Select
            aria-label="Filter batches by status"
            value={statusFilter}
            onChange={(event) => handleStatusChange(event.target.value as StatusFilter)}
            options={statusFilterOptions}
            containerClassName="w-full sm:w-48 lg:w-56"
          />

          {hasFilters ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearch('');
                handleStatusChange('All');
              }}
              className="w-full sm:w-auto"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Clear
            </Button>
          ) : null}
        </div>

        {/* Non-blocking warning if student counts couldn't load */}
        {studentsQuery.isError && !batchesQuery.isError && !batchesQuery.isLoading ? (
          <div className="flex flex-col gap-2 border-b border-border bg-status-upcoming-bg/60 px-4 py-3 text-sm text-status-upcoming-text sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <span>Student counts could not be loaded right now.</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => studentsQuery.refetch()}
              loading={studentsQuery.isFetching}
            >
              Retry counts
            </Button>
          </div>
        ) : null}

        {/* Content states with smooth cross-fade */}
        <AnimatePresence mode="wait" initial={false}>
          {batchesQuery.isLoading ? (
            <motion.div
              key="batches-loading"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <TableSkeleton rows={6} columns={5} />
            </motion.div>
          ) : batchesQuery.isError ? (
            <motion.div
              key="batches-error"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="p-5 sm:p-6"
            >
              <ErrorState
                title="Could not load batches"
                message={getErrorMessage(batchesQuery.error)}
                onRetry={() => batchesQuery.refetch()}
                retrying={batchesQuery.isFetching}
              />
            </motion.div>
          ) : filteredBatches.length === 0 ? (
            <motion.div
              key={hasFilters ? 'batches-no-match' : 'batches-empty'}
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {hasFilters ? (
                <EmptyState
                  icon={<Search className="h-6 w-6" />}
                  title="No matching batches"
                  description="Try adjusting your search query or status filter."
                  action={
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setSearch('');
                        setStatusFilter('All');
                      }}
                    >
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={<Layers className="h-6 w-6" />}
                  title="No batches yet"
                  description="Create your first training batch to start enrolling students."
                  action={
                    <Button onClick={() => setIsCreateOpen(true)}>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      New batch
                    </Button>
                  }
                />
              )}
            </motion.div>
          ) : (
            <motion.div
              key="batches-ready"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <Table
                data={pagination.pageItems}
                columns={columns}
                getRowKey={(batch, idx) => batch.id ?? `batch-${idx}`}
                caption="Training batches"
                onRowClick={handleOpenBatch}
                getRowAriaLabel={(batch) => `View details for ${safeText(batch.name, 'Unnamed batch')}`}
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
                itemLabel="batches"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      <BatchFormModal open={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </div>
  );
}

import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Activity, ArrowRight, Layers, Users } from 'lucide-react';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CountUp,
  EmptyState,
  ErrorState,
  StatCardSkeleton,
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
import { fadeOnly, fadeUp, stagger } from '@/lib/motion';
import type { Student } from '@/lib/types';
import {
  formatDate,
  getDateSortValue,
  getErrorMessage,
  normalizeBatchStatus,
  resolveBatchName,
  safeText,
} from '@/lib/utils';

// Module-level flags ensure Dashboard entrance animations run once on first load only.
let hasStatsAnimated = false;
let hasRecentRowsAnimated = false;

interface StatCardProps {
  label: string;
  value: number;
  onceKey: string;
  helper: string;
  icon: typeof Layers;
  accent?: boolean;
}

function StatCard({ label, value, onceKey, helper, icon: Icon, accent = false }: StatCardProps) {
  return (
    <Card
      padded
      className={
        accent
          ? 'relative flex flex-col justify-between gap-4 overflow-hidden border-accent/35 hover:border-accent/55'
          : 'flex flex-col justify-between gap-4 hover:border-border-strong'
      }
    >
      {accent ? (
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[2px] bg-accent/80" />
      ) : null}
      <div className="flex items-center justify-between gap-3">
        <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-ink-muted">
          {label}
        </p>
        <span
          className={
            accent
              ? 'flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-accent/30 bg-accent-subtle text-accent'
              : 'flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-border bg-surface-subtle text-ink-muted'
          }
          aria-hidden="true"
        >
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <div>
        <p className="text-4xl font-bold tracking-[-0.03em] text-ink tabular-nums">
          <CountUp value={value} onceKey={onceKey} />
        </p>
        <p className="mt-1.5 text-xs text-ink-muted">{helper}</p>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const batchesQuery = useBatchesQuery();
  const studentsQuery = useStudentsQuery();
  const batchMap = useBatchMap(batchesQuery.data);

  const shouldAnimateStatsRef = useRef(!hasStatsAnimated);
  const shouldAnimateRecentRef = useRef(!hasRecentRowsAnimated);

  const statsReady = !batchesQuery.isLoading && !studentsQuery.isLoading && !batchesQuery.isError && !studentsQuery.isError;
  const recentReady = !studentsQuery.isLoading && !studentsQuery.isError;

  useEffect(() => {
    if (statsReady) hasStatsAnimated = true;
  }, [statsReady]);

  useEffect(() => {
    if (recentReady) hasRecentRowsAnimated = true;
  }, [recentReady]);

  const stats = useMemo(() => {
    const batches = batchesQuery.data ?? [];
    const students = studentsQuery.data ?? [];
    const activeBatches = batches.filter(
      (batch) => normalizeBatchStatus(batch.status) === 'Active',
    ).length;

    return {
      totalBatches: batches.length,
      activeBatches,
      totalStudents: students.length,
    };
  }, [batchesQuery.data, studentsQuery.data]);

  const recentStudents = useMemo(() => {
    const students = studentsQuery.data ?? [];
    return [...students]
      .sort((a, b) => getDateSortValue(b.enrollmentDate) - getDateSortValue(a.enrollmentDate))
      .slice(0, 5);
  }, [studentsQuery.data]);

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
                className="rounded-sm font-medium text-accent hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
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
        align: 'right',
        cell: (student) => (
          <span className="whitespace-nowrap">{formatDate(student.enrollmentDate)}</span>
        ),
      },
    ],
    [batchesQuery.isLoading, batchMap],
  );

  const statsError = batchesQuery.isError || studentsQuery.isError;
  const statsErrorMessage = batchesQuery.isError
    ? getErrorMessage(batchesQuery.error)
    : getErrorMessage(studentsQuery.error);

  const handleRetryAll = () => {
    if (batchesQuery.isError) batchesQuery.refetch();
    if (studentsQuery.isError) studentsQuery.refetch();
  };

  const statsState =
    batchesQuery.isLoading || studentsQuery.isLoading ? 'loading' : statsError ? 'error' : 'ready';

  const recentState = studentsQuery.isLoading
    ? 'loading'
    : studentsQuery.isError
      ? 'error'
      : recentStudents.length === 0
        ? 'empty'
        : 'ready';

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Overview of your institute's batches and recent student enrollments."
      />

      {/* Key metrics with cross-fade from skeleton and one-time stagger + count-up */}
      <section aria-label="Key metrics">
        <AnimatePresence mode="wait" initial={false}>
          {statsState === 'loading' ? (
            <motion.div
              key="stats-loading"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
            >
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </motion.div>
          ) : statsState === 'error' ? (
            <motion.div
              key="stats-error"
              variants={fadeOnly}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <ErrorState
                title="Could not load summary metrics"
                message={statsErrorMessage}
                onRetry={handleRetryAll}
                retrying={batchesQuery.isFetching || studentsQuery.isFetching}
              />
            </motion.div>
          ) : (
            <motion.div
              key="stats-ready"
              variants={stagger}
              initial={shouldAnimateStatsRef.current ? 'hidden' : false}
              animate="visible"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
            >
              <motion.div variants={fadeUp} custom={0}>
                <StatCard
                  label="Total batches"
                  value={stats.totalBatches}
                  onceKey="dash-total-batches"
                  helper="All scheduled, active, and completed batches"
                  icon={Layers}
                />
              </motion.div>
              <motion.div variants={fadeUp} custom={1}>
                <StatCard
                  label="Active batches"
                  value={stats.activeBatches}
                  onceKey="dash-active-batches"
                  helper="Currently running batches"
                  icon={Activity}
                  accent
                />
              </motion.div>
              <motion.div variants={fadeUp} custom={2}>
                <StatCard
                  label="Total students"
                  value={stats.totalStudents}
                  onceKey="dash-total-students"
                  helper="Counted directly from student records"
                  icon={Users}
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Recently enrolled students */}
      <section aria-label="Recently enrolled students">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Recently enrolled students</CardTitle>
              <CardDescription>The 5 most recent enrollments across all batches.</CardDescription>
            </div>
            <Link
              to="/students"
              className="inline-flex min-h-touch items-center gap-1.5 rounded-control px-2 text-sm font-medium text-accent transition-colors duration-fast hover:bg-accent-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              View all students
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </CardHeader>

          <AnimatePresence mode="wait" initial={false}>
            {recentState === 'loading' ? (
              <motion.div
                key="recent-loading"
                variants={fadeOnly}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <TableSkeleton rows={5} columns={4} />
              </motion.div>
            ) : recentState === 'error' ? (
              <motion.div
                key="recent-error"
                variants={fadeOnly}
                initial="hidden"
                animate="visible"
                exit="exit"
                className="p-5 sm:p-6"
              >
                <ErrorState
                  title="Could not load recent students"
                  message={getErrorMessage(studentsQuery.error)}
                  onRetry={() => studentsQuery.refetch()}
                  retrying={studentsQuery.isFetching}
                />
              </motion.div>
            ) : recentState === 'empty' ? (
              <motion.div
                key="recent-empty"
                variants={fadeOnly}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <EmptyState
                  icon={<Users className="h-6 w-6" />}
                  title="No students enrolled yet"
                  description="Once you enroll students into batches, the latest five will appear here."
                  action={
                    <Link
                      to="/students"
                      className="inline-flex min-h-touch items-center justify-center rounded-control bg-accent px-4 text-sm font-medium text-accent-foreground shadow-card transition-colors duration-fast hover:bg-accent-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
                    >
                      Go to students
                    </Link>
                  }
                />
              </motion.div>
            ) : (
              <motion.div
                key="recent-ready"
                variants={fadeOnly}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <Table
                  data={recentStudents}
                  columns={columns}
                  getRowKey={(student, idx) => student.id ?? `recent-student-${idx}`}
                  caption="Five most recently enrolled students"
                  animateRowsOnMount={shouldAnimateRecentRef.current}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </Card>
      </section>
    </div>
  );
}

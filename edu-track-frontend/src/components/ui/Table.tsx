import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { fadeOnly, rowFadeIn, TRANSITIONS } from '@/lib/motion';
import { cn } from '@/lib/utils';

function useIsLargeScreen(): boolean {
  const [isLarge, setIsLarge] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true,
  );

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const handleChange = (event: MediaQueryListEvent) => setIsLarge(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return isLarge;
}

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  className?: string;
  headerClassName?: string;
  /** Hide label on stacked mobile card when used as card title/header. */
  mobilePrimary?: boolean;
  /** Place next to the primary title on stacked mobile cards (e.g. status badge). */
  mobileBadge?: boolean;
  /** Omit from mobile card if redundant. */
  hideOnMobile?: boolean;
  /** Span the full row width inside stacked cards (ideal for schedules, emails). */
  mobileFullWidth?: boolean;
  cell: (item: T) => ReactNode;
}

export interface TableProps<T> {
  data: readonly T[];
  columns: readonly TableColumn<T>[];
  getRowKey: (item: T, index: number) => string;
  caption?: string;
  onRowClick?: (item: T) => void;
  getRowAriaLabel?: (item: T) => string;
  /** Optional pagination key so page changes cross-fade smoothly. */
  pageKey?: string | number;
  /** Stagger row entrance on first mount only (capped at first 8 rows). */
  animateRowsOnMount?: boolean;
  className?: string;
}

export function Table<T>({
  data,
  columns,
  getRowKey,
  caption,
  onRowClick,
  getRowAriaLabel,
  pageKey,
  animateRowsOnMount = false,
  className,
}: TableProps<T>) {
  const isLargeScreen = useIsLargeScreen();
  const primaryCol = columns.find((col) => col.mobilePrimary) ?? columns[0];
  const badgeCol = columns.find((col) => col.mobileBadge);
  const detailCols = columns.filter(
    (col) => col.key !== primaryCol?.key && col.key !== badgeCol?.key && !col.hideOnMobile,
  );

  const tableContent = isLargeScreen ? (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead>
          <tr className="border-b border-border bg-surface-subtle/60">
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  'whitespace-nowrap px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-ink-muted',
                  column.align === 'right' && 'text-right',
                  column.headerClassName,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border bg-surface">
          <AnimatePresence initial={animateRowsOnMount}>
            {data.map((item, index) => {
              const rowKey = getRowKey(item, index);
              const clickable = Boolean(onRowClick);
              return (
                <motion.tr
                  key={rowKey}
                  custom={animateRowsOnMount ? index : 0}
                  variants={rowFadeIn}
                  initial={animateRowsOnMount ? 'hidden' : false}
                  animate="visible"
                  exit="exit"
                  layout="position"
                  transition={TRANSITIONS.normal}
                  onClick={clickable ? () => onRowClick?.(item) : undefined}
                  onKeyDown={
                    clickable
                      ? (event) => {
                          if (event.key === 'Enter' || event.key === ' ') {
                            event.preventDefault();
                            onRowClick?.(item);
                          }
                        }
                      : undefined
                  }
                  tabIndex={clickable ? 0 : undefined}
                  role={clickable ? 'link' : undefined}
                  aria-label={clickable ? getRowAriaLabel?.(item) : undefined}
                  className={cn(
                    'transition-colors duration-fast ease-out motion-reduce:transition-none',
                    clickable &&
                      'cursor-pointer hover:bg-surface-hover focus-visible:bg-surface-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent',
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        'px-6 py-4 align-middle text-ink-secondary',
                        column.align === 'right' && 'text-right tabular-nums',
                        column.className,
                      )}
                    >
                      {column.cell(item)}
                    </td>
                  ))}
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  ) : (
    <ul className="divide-y divide-border" aria-label={caption}>
      <AnimatePresence initial={animateRowsOnMount}>
        {data.map((item, index) => {
          const rowKey = getRowKey(item, index);
          const clickable = Boolean(onRowClick);

          return (
            <motion.li
              key={rowKey}
              custom={animateRowsOnMount ? index : 0}
              variants={rowFadeIn}
              initial={animateRowsOnMount ? 'hidden' : false}
              animate="visible"
              exit="exit"
              layout="position"
              transition={TRANSITIONS.normal}
              className="bg-surface"
            >
              <div
                onClick={clickable ? () => onRowClick?.(item) : undefined}
                onKeyDown={
                  clickable
                    ? (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          onRowClick?.(item);
                        }
                      }
                    : undefined
                }
                tabIndex={clickable ? 0 : undefined}
                role={clickable ? 'link' : undefined}
                aria-label={clickable ? getRowAriaLabel?.(item) : undefined}
                className={cn(
                  'space-y-3 p-4 transition-colors duration-fast ease-out motion-reduce:transition-none',
                  clickable &&
                    'cursor-pointer hover:bg-surface-hover active:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1 text-sm font-medium text-ink">
                    {primaryCol?.cell(item)}
                  </div>
                  {badgeCol ? <div className="shrink-0">{badgeCol.cell(item)}</div> : null}
                </div>

                {detailCols.length > 0 ? (
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-2.5 text-sm min-[420px]:grid-cols-2 sm:grid-cols-3">
                    {detailCols.map((col) => (
                      <div
                        key={col.key}
                        className={cn(
                          'min-w-0',
                          col.mobileFullWidth && 'min-[420px]:col-span-2 sm:col-span-1',
                        )}
                      >
                        <dt className="text-xs font-medium text-ink-muted">{col.header}</dt>
                        <dd className="mt-0.5 break-words text-ink-secondary">{col.cell(item)}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            </motion.li>
          );
        })}
      </AnimatePresence>
    </ul>
  );

  if (pageKey === undefined) {
    return <div className={cn('w-full', className)}>{tableContent}</div>;
  }

  return (
    <div className={cn('w-full', className)}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={pageKey}
          variants={fadeOnly}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {tableContent}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

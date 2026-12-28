import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useDragControls, type PanInfo } from 'motion/react';
import { X } from 'lucide-react';
import { backdropFade, errorSlideDown, panelSlide, scaleIn, SPRING } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { Button } from './Button';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Called when user confirms discarding unsaved edits while isDirty is true. */
  onDiscard?: () => void;
  /** Prevents losing unsaved form input without confirmation. */
  isDirty?: boolean;
  /** Disables closing while a mutation is saving. */
  preventClose?: boolean;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Render prop providing `requestClose` so footer Cancel buttons share the unsaved-changes guard. */
  renderFooter?: (requestClose: () => void) => ReactNode;
  /** Default 'panel' opens as a side panel on desktop and full screen on mobile. */
  variant?: 'panel' | 'dialog';
  className?: string;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

function useIsMobileViewport(): boolean {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false,
  );

  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)');
    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return isMobile;
}

export function Modal({
  open,
  onClose,
  onDiscard,
  isDirty = false,
  preventClose = false,
  title,
  description,
  children,
  footer,
  renderFooter,
  variant = 'panel',
  className,
}: ModalProps) {
  const titleId = useId();
  const descriptionId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const dragControls = useDragControls();
  const isMobile = useIsMobileViewport();
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      setConfirmDiscardOpen(false);
    }
  }, [open]);

  const requestClose = useCallback(() => {
    if (preventClose) return;
    if (isDirty) {
      setConfirmDiscardOpen(true);
      return;
    }
    setConfirmDiscardOpen(false);
    onClose();
  }, [preventClose, isDirty, onClose]);

  const handleConfirmDiscard = () => {
    setConfirmDiscardOpen(false);
    if (onDiscard) {
      onDiscard();
    } else {
      onClose();
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 100 || info.velocity.y > 500) {
      requestClose();
    }
  };

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;
      const firstInput = container.querySelector<HTMLElement>(
        'input:not([disabled]), select:not([disabled]), textarea:not([disabled])',
      );
      if (firstInput) {
        firstInput.focus();
      } else {
        container.focus();
      }
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        requestClose();
        return;
      }

      if (event.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;
      const focusable = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey) {
        if (document.activeElement === first || document.activeElement === container) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, requestClose]);

  const canDragClose = variant === 'panel' && isMobile && !preventClose;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div
          key="modal-root"
          className={cn(
            'fixed inset-0 z-50 flex',
            variant === 'panel' ? 'justify-end' : 'items-center justify-center p-4',
          )}
        >
          {/* Fading Backdrop */}
          <motion.div
            variants={backdropFade}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 bg-slate-950/50"
            onClick={requestClose}
            aria-hidden="true"
          />

          {/* Outer slide/scale wrapper (one transform per element) */}
          <motion.div
            variants={variant === 'panel' ? panelSlide : scaleIn}
            initial="hidden"
            animate="visible"
            exit="exit"
            className={cn(
              'relative z-10 flex',
              variant === 'panel' ? 'h-full w-full md:max-w-lg' : 'w-full max-w-md',
            )}
          >
            {/* Inner drag-to-close wrapper (active on mobile panels only, initiated from header) */}
            <motion.div
              ref={containerRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descriptionId : undefined}
              tabIndex={-1}
              drag={canDragClose ? 'y' : false}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.4 }}
              dragTransition={{ bounceStiffness: 400, bounceDamping: 35 }}
              onDragEnd={canDragClose ? handleDragEnd : undefined}
              transition={SPRING}
              className={cn(
                'flex flex-1 flex-col bg-surface text-ink shadow-panel focus:outline-none',
                variant === 'panel'
                  ? 'h-full w-full md:border-l md:border-border'
                  : 'w-full rounded-card border border-border',
                className,
              )}
            >
              {/* Draggable mobile handle + Header */}
              <div
                onPointerDown={
                  canDragClose ? (event) => dragControls.start(event) : undefined
                }
                className={cn(
                  'shrink-0 border-b border-border px-5 pb-4 pt-3 sm:px-6 md:pt-4',
                  canDragClose && 'cursor-grab touch-none active:cursor-grabbing',
                )}
              >
                {variant === 'panel' ? (
                  <div
                    aria-hidden="true"
                    className="mx-auto mb-3 h-1 w-10 rounded-full bg-border-strong md:hidden"
                  />
                ) : null}
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <h2 id={titleId} className="text-lg font-semibold tracking-tight text-ink">
                      {title}
                    </h2>
                    {description ? (
                      <p id={descriptionId} className="text-sm text-ink-muted">
                        {description}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={requestClose}
                    disabled={preventClose}
                    aria-label="Close panel"
                    className="-mr-2 shrink-0 text-ink-muted hover:text-ink"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </Button>
                </div>
              </div>

              {/* Unsaved changes confirmation bar */}
              <AnimatePresence>
                {confirmDiscardOpen ? (
                  <motion.div
                    role="alert"
                    variants={errorSlideDown}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="flex shrink-0 flex-col gap-3 border-b border-status-upcoming-border bg-status-upcoming-bg px-5 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <p className="text-sm font-medium text-status-upcoming-text">
                      Discard unsaved changes?
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setConfirmDiscardOpen(false)}
                      >
                        Keep editing
                      </Button>
                      <Button variant="danger" size="sm" onClick={handleConfirmDiscard}>
                        Discard
                      </Button>
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

              {/* Footer */}
              {renderFooter || footer ? (
                <div className="shrink-0 border-t border-border bg-surface px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
                  {renderFooter ? renderFooter(requestClose) : footer}
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

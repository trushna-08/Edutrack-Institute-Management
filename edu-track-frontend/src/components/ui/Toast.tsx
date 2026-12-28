import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';
import { checkDraw, SPRING, toastSlide } from '@/lib/motion';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'error';

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastOptions, 'title' | 'variant'>> {
  id: string;
  description?: string;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => void;
  success: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

function DrawnCheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="mt-0.5 h-5 w-5 shrink-0 text-status-active-text"
    >
      <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.75" opacity="0.35" />
      <motion.path
        d="M8 12.5l2.7 2.7L16.5 9.2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        variants={checkDraw}
        initial="hidden"
        animate="visible"
      />
    </svg>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, variant = 'success', durationMs = 4500 }: ToastOptions) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const item: ToastItem = { id, title, description, variant };

      setToasts((prev) => [...prev.slice(-3), item]);

      const timer = window.setTimeout(() => dismiss(id), durationMs);
      timersRef.current.set(id, timer);
    },
    [dismiss],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (title, description) => showToast({ title, description, variant: 'success' }),
      error: (title, description) =>
        showToast({ title, description, variant: 'error', durationMs: 6000 }),
    }),
    [showToast],
  );

  const handleDragEnd = (id: string, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 80 || Math.abs(info.velocity.x) > 400) {
      dismiss(id);
    }
  };

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-relevant="additions"
        className="pointer-events-none fixed inset-x-4 bottom-[calc(theme(spacing.bottom-nav)+1rem)] z-[60] flex flex-col gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:w-full md:max-w-sm"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const isError = toast.variant === 'error';
            return (
              <motion.div
                key={toast.id}
                layout="position"
                variants={toastSlide}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={SPRING}
              >
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.5}
                  onDragEnd={(_event, info) => handleDragEnd(toast.id, info)}
                  role={isError ? 'alert' : 'status'}
                  className={cn(
                    'pointer-events-auto flex cursor-grab items-start gap-3 rounded-card border bg-surface p-4 shadow-toast active:cursor-grabbing',
                    isError ? 'border-status-danger-border' : 'border-status-active-border',
                  )}
                >
                  {isError ? (
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-status-danger-text"
                      aria-hidden="true"
                    />
                  ) : (
                    <DrawnCheckIcon />
                  )}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="text-sm font-semibold text-ink">{toast.title}</p>
                    {toast.description ? (
                      <p className="break-words text-sm text-ink-muted">{toast.description}</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(toast.id)}
                    aria-label="Dismiss notification"
                    className="-mr-1.5 -mt-1.5 flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-control text-ink-muted transition-colors duration-fast hover:bg-surface-subtle hover:text-ink"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </motion.div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}

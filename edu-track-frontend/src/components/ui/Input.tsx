import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { errorSlideDown, shakeOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leadingIcon?: ReactNode;
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      id,
      label,
      error,
      hint,
      leadingIcon,
      className,
      containerClassName,
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    const describedBy = [error ? errorId : null, hint && !error ? hintId : null]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label ? (
          <label htmlFor={inputId} className="text-sm font-medium text-ink-secondary">
            {label}
            {required ? (
              <span className="ml-0.5 text-status-danger-text" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
        ) : null}

        <motion.div
          variants={shakeOnce}
          initial="idle"
          animate={error ? 'shake' : 'idle'}
          className="relative flex items-center"
        >
          {leadingIcon ? (
            <span
              className="pointer-events-none absolute left-3 flex items-center text-ink-muted"
              aria-hidden="true"
            >
              {leadingIcon}
            </span>
          ) : null}
          <input
            ref={ref}
            id={inputId}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy || undefined}
            className={cn(
              'min-h-touch w-full rounded-control border bg-surface px-3 py-2 text-sm text-ink',
              'placeholder:text-ink-muted',
              'transition-colors duration-fast ease-out motion-reduce:transition-none',
              'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent',
              'disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-muted',
              leadingIcon && 'pl-10',
              error
                ? 'border-status-danger-text focus:border-status-danger-text focus:ring-status-danger-text'
                : 'border-border-strong',
              className,
            )}
            {...props}
          />
        </motion.div>

        <AnimatePresence mode="wait" initial={false}>
          {error ? (
            <motion.p
              key="error"
              id={errorId}
              role="alert"
              variants={errorSlideDown}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="text-xs font-medium text-status-danger-text"
            >
              {error}
            </motion.p>
          ) : hint ? (
            <p key="hint" id={hintId} className="text-xs text-ink-muted">
              {hint}
            </p>
          ) : null}
        </AnimatePresence>
      </div>
    );
  },
);

Input.displayName = 'Input';

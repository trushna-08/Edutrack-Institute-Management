import { forwardRef, useId, type SelectHTMLAttributes } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { errorSlideDown, shakeOnce } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      id,
      label,
      error,
      hint,
      options,
      placeholder,
      className,
      containerClassName,
      required,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const errorId = `${selectId}-error`;
    const hintId = `${selectId}-hint`;

    const describedBy = [error ? errorId : null, hint && !error ? hintId : null]
      .filter(Boolean)
      .join(' ');

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label ? (
          <label htmlFor={selectId} className="text-sm font-medium text-ink-secondary">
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
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy || undefined}
            className={cn(
              'min-h-touch w-full rounded-control border bg-surface px-3 py-2 text-sm text-ink',
              'transition-colors duration-fast ease-out motion-reduce:transition-none',
              'focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent',
              'disabled:cursor-not-allowed disabled:bg-surface-subtle disabled:text-ink-muted',
              error
                ? 'border-status-danger-text focus:border-status-danger-text focus:ring-status-danger-text'
                : 'border-border-strong',
              className,
            )}
            {...props}
          >
            {placeholder ? (
              <option value="" disabled={required}>
                {placeholder}
              </option>
            ) : null}
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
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

Select.displayName = 'Select';

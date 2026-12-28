import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { buttonInteraction } from '@/lib/motion';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';

export interface ButtonProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onDrag' | 'onDragStart' | 'onDragEnd' | 'onAnimationStart'
  > {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-foreground hover:bg-accent-hover border border-accent/20 font-semibold shadow-accent-glow',
  secondary:
    'bg-surface text-ink border border-border-strong hover:bg-surface-hover hover:border-accent/45 shadow-card',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-surface-subtle hover:text-ink',
  danger:
    'bg-status-danger-bg text-status-danger-text border border-status-danger-border hover:opacity-90',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-touch px-3.5 text-sm',
  md: 'min-h-touch px-4 text-sm',
  icon: 'min-h-touch min-w-touch p-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled,
      children,
      type = 'button',
      ...props
    },
    ref,
  ) => {
    const isDisabled = disabled || loading;

    return (
      <motion.button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        whileHover={isDisabled ? undefined : buttonInteraction.whileHover}
        whileTap={isDisabled ? undefined : buttonInteraction.whileTap}
        transition={buttonInteraction.transition}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap',
          'transition-colors duration-fast ease-out motion-reduce:transition-none',
          'disabled:cursor-not-allowed disabled:opacity-60',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" /> : null}
        {children}
      </motion.button>
    );
  },
);

Button.displayName = 'Button';

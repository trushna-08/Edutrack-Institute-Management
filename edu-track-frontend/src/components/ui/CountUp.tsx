import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { DURATIONS } from '@/lib/motion';

export interface CountUpProps {
  value: number;
  /** Optional unique key so the count-up runs only once across the app session. */
  onceKey?: string;
  className?: string;
}

const completedCountKeys = new Set<string>();

/**
 * Counts smoothly from 0 to `value` once when scrolled into view.
 * Uses the shared slow duration (0.5s) and disables animation when
 * reduced motion is preferred.
 */
export function CountUp({ value, onceKey, className }: CountUpProps) {
  const alreadyDone = onceKey ? completedCountKeys.has(onceKey) : false;
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.3 });
  const shouldReduceMotion = useReducedMotion();
  const hasAnimatedRef = useRef(alreadyDone);
  const [display, setDisplay] = useState(shouldReduceMotion || alreadyDone ? value : 0);

  useEffect(() => {
    if (shouldReduceMotion || hasAnimatedRef.current) {
      setDisplay(value);
      if (onceKey) completedCountKeys.add(onceKey);
      return;
    }

    if (!isInView) return;

    hasAnimatedRef.current = true;
    if (onceKey) completedCountKeys.add(onceKey);

    let rafId = 0;
    const startTime = performance.now();
    const durationMs = DURATIONS.slow * 1000;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isInView, shouldReduceMotion, value, onceKey]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

import type { Transition, Variants } from 'motion/react';

/**
 * Shared Motion System for EduTrack.
 * Every animated component imports from this file — no one-off timings.
 */
export const DURATIONS = {
  fast: 0.15,
  normal: 0.3,
  slow: 0.5,
} as const;

export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING: Transition = {
  type: 'spring',
  stiffness: 400,
  damping: 35,
};

export const MAX_STAGGER_ITEMS = 8;
export const STAGGER_STEP = 0.08;

export function getStaggerDelay(index: number): number {
  return index < MAX_STAGGER_ITEMS ? index * STAGGER_STEP : 0;
}

export const VIEWPORT_ONCE = { once: true, amount: 0.2 } as const;

export const TRANSITIONS = {
  fast: { duration: DURATIONS.fast, ease: EASE } satisfies Transition,
  normal: { duration: DURATIONS.normal, ease: EASE } satisfies Transition,
  slow: { duration: DURATIONS.slow, ease: EASE } satisfies Transition,
  spring: SPRING,
} as const;

/** Shared interaction preset for all buttons. */
export const buttonInteraction = {
  whileHover: { scale: 1.02 },
  whileTap: { scale: 0.97 },
  transition: TRANSITIONS.fast,
} as const;

/** Core shared variants */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATIONS.normal,
      delay: getStaggerDelay(index),
      ease: EASE,
    },
  }),
};

export const stagger: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: STAGGER_STEP,
    },
  },
};

export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 24 },
  visible: {
    opacity: 1,
    x: 0,
    transition: TRANSITIONS.slow,
  },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: TRANSITIONS.normal,
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    transition: TRANSITIONS.fast,
  },
};

/** Supporting motion variants built from the shared tokens */
export const headerSlideDown: Variants = {
  hidden: { opacity: 0, y: -16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: TRANSITIONS.normal,
  },
};

export const fadeOnly: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: TRANSITIONS.normal,
  },
  exit: {
    opacity: 0,
    transition: TRANSITIONS.fast,
  },
};

export const rowFadeIn: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: (index: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: DURATIONS.normal,
      delay: getStaggerDelay(index),
      ease: EASE,
    },
  }),
  exit: {
    opacity: 0,
    transition: TRANSITIONS.fast,
  },
};

export const dividerGrow: Variants = {
  hidden: { scaleX: 0 },
  visible: {
    scaleX: 1,
    transition: TRANSITIONS.slow,
  },
};

export const underlineDraw: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: DURATIONS.slow, ease: EASE, delay: 0.24 },
      opacity: { duration: DURATIONS.fast, ease: EASE, delay: 0.24 },
    },
  },
};

export const checkDraw: Variants = {
  hidden: { pathLength: 0 },
  visible: {
    pathLength: 1,
    transition: { duration: DURATIONS.normal, ease: EASE, delay: 0.08 },
  },
};

export const pageTransition: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: {
    opacity: 1,
    y: 0,
    transition: TRANSITIONS.normal,
  },
  exit: {
    opacity: 0,
    transition: TRANSITIONS.fast,
  },
};

export const backdropFade: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: TRANSITIONS.normal },
  exit: { opacity: 0, transition: TRANSITIONS.fast },
};

export const panelSlide: Variants = {
  hidden: { x: '100%' },
  visible: { x: 0, transition: TRANSITIONS.normal },
  exit: { x: '100%', transition: TRANSITIONS.fast },
};

export const toastSlide: Variants = {
  hidden: { opacity: 0, x: 24, scale: 0.96 },
  visible: { opacity: 1, x: 0, scale: 1, transition: TRANSITIONS.normal },
  exit: { opacity: 0, x: 40, transition: TRANSITIONS.fast },
};

export const errorSlideDown: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: { opacity: 1, y: 0, transition: TRANSITIONS.fast },
  exit: { opacity: 0, y: -4, transition: TRANSITIONS.fast },
};

export const shakeOnce: Variants = {
  idle: { x: 0 },
  shake: {
    x: [0, -6, 6, -4, 4, 0],
    transition: { duration: DURATIONS.normal, ease: EASE },
  },
};

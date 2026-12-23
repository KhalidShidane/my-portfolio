import { DURATION, EASE, STAGGER } from './config';

const transition = (duration = DURATION.base, delay = 0) => ({
  duration,
  delay,
  ease: EASE.cinematic,
});

/** Directional fade-in. Usage: variants={fadeIn('up', 0.2)} */
export const fadeIn = (direction = 'up', delay = 0, distance = 32) => {
  const axis = {
    up: { y: distance },
    down: { y: -distance },
    left: { x: distance },
    right: { x: -distance },
  };
  return {
    hidden: { opacity: 0, ...(axis[direction] ?? {}) },
    visible: { opacity: 1, x: 0, y: 0, transition: transition(DURATION.base, delay) },
  };
};

export const scaleIn = (delay = 0) => ({
  hidden: { opacity: 0, scale: 0.94 },
  visible: { opacity: 1, scale: 1, transition: transition(DURATION.base, delay) },
});

/** Cinematic blur-to-sharp reveal, ideal for headings. */
export const blurIn = (delay = 0) => ({
  hidden: { opacity: 0, filter: 'blur(12px)', y: 16 },
  visible: { opacity: 1, filter: 'blur(0px)', y: 0, transition: transition(DURATION.slow, delay) },
});

/** Parent container that staggers its children's `visible` variant. */
export const staggerContainer = (stagger = STAGGER.base, delayChildren = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren } },
});

/** Reduced-motion fallback: opacity only, no movement. */
export const fadeOnly = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: DURATION.fast } },
};

/**
 * Single source of truth for motion timing.
 * Keep easing curves in sync with --ease-* tokens in styles/index.css.
 */
export const EASE = {
  cinematic: [0.22, 1, 0.36, 1],
  snappy: [0.65, 0, 0.35, 1],
};

/** GSAP accepts CSS cubic-bezier strings via CustomEase only, so we map to built-ins. */
export const GSAP_EASE = {
  cinematic: 'expo.out',
  snappy: 'power3.inOut',
};

export const DURATION = {
  fast: 0.3,
  base: 0.6,
  slow: 0.9,
  cinematic: 1.2,
};

export const STAGGER = {
  tight: 0.06,
  base: 0.1,
  loose: 0.16,
};

/** Default viewport settings for scroll-triggered reveals. */
export const VIEWPORT = { once: true, amount: 0.25 };

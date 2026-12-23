import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { DURATION, GSAP_EASE } from './config';

gsap.registerPlugin(ScrollTrigger, useGSAP);

gsap.defaults({ duration: DURATION.base, ease: GSAP_EASE.cinematic });

// Phones resize the viewport when the address bar hides/shows; re-measuring the whole
// page on each of those is expensive and unnecessary.
ScrollTrigger.config({ ignoreMobileResize: true });

let refreshTimer = null;
/**
 * Request a ScrollTrigger re-measure after content changed the page height.
 * Calls are coalesced: several sections loading together cause ONE refresh
 * (each refresh measures the whole page, which is costly on mobile).
 */
export function scheduleScrollTriggerRefresh(delay = 150) {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => {
    refreshTimer = null;
    if (ScrollTrigger.getAll().length > 0) ScrollTrigger.refresh();
  }, delay);
}

/** True while a refresh is scheduled (hash scrolling waits so it isn't interrupted). */
export const isScrollTriggerRefreshPending = () => refreshTimer !== null;

/** Shared ScrollTrigger defaults for section-level reveals. */
export const scrollTriggerDefaults = {
  start: 'top 80%',
  end: 'bottom 20%',
  toggleActions: 'play none none reverse',
};

/**
 * Respect the user's motion preference inside GSAP timelines:
 *   const mm = createMotionMatchMedia();
 *   mm.add(MOTION_QUERIES.ok, () => { ...animations });
 */
export const MOTION_QUERIES = {
  ok: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
};

export const createMotionMatchMedia = () => gsap.matchMedia();

export { gsap, ScrollTrigger, useGSAP };

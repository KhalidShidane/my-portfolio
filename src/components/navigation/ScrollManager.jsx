import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { isScrollTriggerRefreshPending } from '@/animations/gsap';
import { hasPendingResources } from '@/services/resourceStore';

// ~2 s at 60 fps: wait for the target to exist and for API content above it to load,
// so the final position isn't shifted by sections that render later.
const MAX_FRAMES = 120;
const SETTLED_FRAMES = 3;

/**
 * Router-aware scrolling:
 * - `/#section` → smooth-scroll to that section (also from other routes)
 * - new path without hash → jump to top
 * `key` changes on every navigation, so re-clicking the same link re-scrolls.
 */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    }

    const id = decodeURIComponent(hash.slice(1));
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame;
    let attempts = 0;
    let stableFrames = 0;

    const scroll = () => {
      const el = document.getElementById(id);
      // Require a few consecutive settled frames so post-load layout work
      // (e.g. ScrollTrigger.refresh) finishes before the smooth scroll starts.
      stableFrames =
        el && !hasPendingResources() && !isScrollTriggerRefreshPending() ? stableFrames + 1 : 0;
      if (stableFrames >= SETTLED_FRAMES || (el && attempts >= MAX_FRAMES)) {
        el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      } else if (attempts++ < MAX_FRAMES) {
        frame = requestAnimationFrame(scroll);
      }
    };
    scroll();

    return () => cancelAnimationFrame(frame);
  }, [pathname, hash, key]);

  return null;
}

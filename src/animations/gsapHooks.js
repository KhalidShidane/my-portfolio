import { createMotionMatchMedia, gsap, MOTION_QUERIES, useGSAP } from './gsap';

const DESKTOP_MOTION = `(min-width: 768px) and ${MOTION_QUERIES.ok}`;

/**
 * Gentle, randomised floating for decorative elements inside `scope`.
 * Elements are matched by `[data-float]`. Desktop + motion-allowed only.
 */
export function useFloatingElements(scope) {
  useGSAP(
    () => {
      const mm = createMotionMatchMedia();
      mm.add(DESKTOP_MOTION, () => {
        gsap.utils.toArray('[data-float]', scope.current).forEach((el, i) => {
          gsap.to(el, {
            y: gsap.utils.random(-14, 14),
            x: gsap.utils.random(-8, 8),
            rotation: gsap.utils.random(-6, 6),
            duration: gsap.utils.random(3.5, 6),
            delay: i * 0.2,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          });
        });
      });
    },
    { scope },
  );
}

/**
 * Scroll-scrubbed parallax: elements with `[data-parallax="<speed>"]` inside
 * `scope` drift vertically as the scope scrolls out of view.
 */
export function useParallax(scope) {
  useGSAP(
    () => {
      const mm = createMotionMatchMedia();
      mm.add(DESKTOP_MOTION, () => {
        gsap.utils.toArray('[data-parallax]', scope.current).forEach((el) => {
          const speed = Number(el.dataset.parallax) || 0.2;
          gsap.to(el, {
            yPercent: speed * 100,
            ease: 'none',
            scrollTrigger: {
              trigger: scope.current,
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });
        });
      });
    },
    { scope },
  );
}

/** Draws a line (scaleY 0 → 1) as `scope` scrolls through the viewport. */
export function useScrollProgressLine(scope, lineRef) {
  useGSAP(
    () => {
      const mm = createMotionMatchMedia();
      mm.add(MOTION_QUERIES.ok, () => {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            transformOrigin: 'top center',
            scrollTrigger: {
              trigger: scope.current,
              start: 'top 70%',
              end: 'bottom 60%',
              scrub: 0.6,
            },
          },
        );
      });
    },
    { scope },
  );
}

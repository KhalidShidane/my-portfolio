import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useFinePointer } from '@/hooks';

const INTERACTIVE = 'a, button, [role="button"], label, select, [data-cursor="hover"]';
// Over these the native cursor takes over (text caret, not-allowed).
const NATIVE_CURSOR =
  'input, textarea, [contenteditable="true"], button:disabled, [aria-disabled="true"]';

/**
 * Dot + trailing ring cursor. Desktop (fine pointer) only; disabled with
 * reduced motion. The native cursor is restored over text inputs.
 */
export default function CustomCursor() {
  const finePointer = useFinePointer();
  const reduceMotion = useReducedMotion();
  const enabled = finePointer && !reduceMotion;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 350, damping: 30, mass: 0.5 });
  const ringY = useSpring(y, { stiffness: 350, damping: 30, mass: 0.5 });
  const [state, setState] = useState({ hover: false, hidden: true, text: false });

  useEffect(() => {
    if (!enabled) return undefined;
    document.documentElement.classList.add('has-custom-cursor');

    const onMove = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target instanceof Element ? e.target : null;
      const next = {
        hidden: false,
        text: Boolean(target?.closest(NATIVE_CURSOR)),
        hover: Boolean(target?.closest(INTERACTIVE)),
      };
      setState((s) =>
        s.hidden === next.hidden && s.text === next.text && s.hover === next.hover ? s : next,
      );
    };
    const onLeave = () => setState((s) => ({ ...s, hidden: true }));

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  const visible = !state.hidden && !state.text;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[300]">
      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          scale: state.hover ? 1.8 : 1,
          opacity: visible ? 1 : 0,
          backgroundColor: state.hover ? 'rgb(34 211 238 / 0.08)' : 'rgb(34 211 238 / 0)',
        }}
        transition={{ duration: 0.25 }}
        className="absolute -top-4 -left-4 size-8 rounded-full border border-cyan/60"
      />
      <motion.div
        style={{ x, y }}
        animate={{ opacity: visible && !state.hover ? 1 : 0 }}
        transition={{ duration: 0.15 }}
        className="absolute -top-1 -left-1 size-2 rounded-full bg-cyan shadow-glow-cyan"
      />
    </div>
  );
}

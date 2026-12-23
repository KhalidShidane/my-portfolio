import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { useFinePointer } from '@/hooks';

const SPRING = { stiffness: 220, damping: 18, mass: 0.4 };

/**
 * Pulls its child toward the cursor while hovered.
 * Automatically inert on touch devices and with reduced motion.
 */
export default function Magnetic({ strength = 0.3, className, children }) {
  const ref = useRef(null);
  const finePointer = useFinePointer();
  const reduceMotion = useReducedMotion();
  const x = useSpring(useMotionValue(0), SPRING);
  const y = useSpring(useMotionValue(0), SPRING);
  const enabled = finePointer && !reduceMotion;

  const onPointerMove = (e) => {
    if (!enabled) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * strength);
    y.set((e.clientY - (rect.top + rect.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className={className ?? 'inline-block'}
    >
      {children}
    </motion.div>
  );
}

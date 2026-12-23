import { motion } from 'framer-motion';
import { cn } from '@/utils';

const LINE = 'absolute left-1/2 h-[1.5px] w-5 -translate-x-1/2 rounded-full bg-heading';
const TRANSITION = { duration: 0.3 };

/** Animated hamburger ↔ close icon button. */
export default function MenuToggle({ ref, open, controls, onClick, className }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls={controls}
      aria-label={open ? 'Close menu' : 'Open menu'}
      className={cn(
        'relative size-11 rounded-full border border-line-strong bg-surface/60',
        className,
      )}
    >
      <motion.span
        aria-hidden="true"
        className={LINE}
        initial={false}
        animate={open ? { top: '50%', rotate: 45 } : { top: '40%', rotate: 0 }}
        transition={TRANSITION}
      />
      <motion.span
        aria-hidden="true"
        className={LINE}
        initial={false}
        animate={open ? { top: '50%', rotate: -45 } : { top: '60%', rotate: 0 }}
        transition={TRANSITION}
      />
    </button>
  );
}

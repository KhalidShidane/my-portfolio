import { useEffect, useState } from 'react';
import { animate, motion } from 'framer-motion';
import { EASE } from '@/animations';

const LOAD_DURATION = 1.4;

/**
 * Brief branded intro: counter + progress bar, then a curtain lift.
 * Calls `onComplete` when the counter finishes; the parent unmounts it
 * inside <AnimatePresence> so the exit animation plays.
 */
export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: LOAD_DURATION,
      ease: EASE.snappy,
      onUpdate: (v) => setProgress(Math.round(v)),
      onComplete,
    });
    return () => controls.stop();
  }, [onComplete]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.8, ease: EASE.cinematic }}
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      className="fixed inset-0 z-[400] grid place-items-center bg-void"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_50%,rgb(59_130_246/0.18),transparent_70%)]"
      />
      <div className="relative flex w-56 flex-col items-center gap-6">
        <motion.span
          initial={{ opacity: 0, scale: 0.8, filter: 'blur(8px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 0.6, ease: EASE.cinematic }}
          className="grid size-16 place-items-center rounded-2xl border border-line-accent bg-surface font-mono text-xl text-cyan shadow-glow"
          aria-hidden="true"
        >
          {'</>'}
        </motion.span>
        <div className="h-px w-full overflow-hidden bg-line-strong">
          <div
            className="h-full origin-left bg-linear-to-r from-accent to-cyan"
            style={{ transform: `scaleX(${progress / 100})` }}
          />
        </div>
        <p className="font-mono text-xs tracking-[0.3em] text-muted tabular-nums">
          {String(progress).padStart(3, '0')}%
        </p>
      </div>
    </motion.div>
  );
}

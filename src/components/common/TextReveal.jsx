import { motion } from 'framer-motion';
import { DURATION, EASE, VIEWPORT } from '@/animations';
import { cn } from '@/utils';

const container = (stagger, delay) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});

const word = {
  hidden: { y: '110%', opacity: 0 },
  visible: { y: '0%', opacity: 1, transition: { duration: DURATION.slow, ease: EASE.cinematic } },
};

/**
 * Masked word-by-word reveal. Screen readers read the full text once
 * (sr-only copy); the animated words are hidden from assistive tech.
 * - `play` (boolean) controls the animation manually (e.g. after the loader);
 *   omit it to reveal when scrolled into view.
 */
export default function TextReveal({ text, play, delay = 0, stagger = 0.08, className }) {
  const trigger =
    play === undefined
      ? { initial: 'hidden', whileInView: 'visible', viewport: VIEWPORT }
      : { initial: 'hidden', animate: play ? 'visible' : 'hidden' };

  return (
    <span className={cn('block', className)}>
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        variants={container(stagger, delay)}
        className="block"
        {...trigger}
      >
        {text.split(' ').map((w, i) => (
          <span key={`${w}-${i}`} className="inline-block overflow-hidden pb-[0.1em] align-bottom">
            <motion.span variants={word} className="inline-block">
              {w}
              {' '}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </span>
  );
}

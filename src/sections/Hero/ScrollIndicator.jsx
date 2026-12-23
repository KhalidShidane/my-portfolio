import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { sectionPath } from '@/data/navigation';

/** Animated mouse indicator linking to the next section. */
export default function ScrollIndicator({ play, target = 'about' }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={play ? { opacity: 1, y: 0 } : undefined}
      transition={{ delay: 1.4, duration: 0.8 }}
      className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 md:block"
    >
      <Link
        to={sectionPath(target)}
        className="group flex flex-col items-center gap-3 text-xs tracking-[0.25em] text-subtle uppercase transition-colors hover:text-heading"
      >
        <span className="flex h-10 w-6 justify-center rounded-full border border-line-strong pt-2 transition-colors group-hover:border-line-accent">
          <span aria-hidden="true" className="size-1.5 animate-scroll-dot rounded-full bg-cyan" />
        </span>
        Scroll
        <span className="sr-only"> to the About section</span>
      </Link>
    </motion.div>
  );
}

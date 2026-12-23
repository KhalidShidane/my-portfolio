import { motion } from 'framer-motion';
import { blurIn, fadeIn, staggerContainer, VIEWPORT } from '@/animations';
import { cn } from '@/utils';

/**
 * Consistent section header: numbered eyebrow, title, optional description.
 * Pass the same `id` to <Section labelledBy={id}>.
 */
export default function SectionHeading({
  id,
  index,
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}) {
  const centered = align === 'center';

  return (
    <motion.header
      variants={staggerContainer(0.12)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      className={cn('mb-12 max-w-2xl sm:mb-16', centered && 'mx-auto text-center', className)}
    >
      {eyebrow && (
        <motion.p
          variants={fadeIn('up', 0, 12)}
          className={cn(
            'mb-5 flex items-center gap-3 font-mono text-xs tracking-[0.2em] text-cyan uppercase',
            centered && 'justify-center',
          )}
        >
          <span aria-hidden="true" className="h-px w-8 bg-linear-to-r from-transparent to-cyan" />
          {index && <span className="text-subtle">{index}</span>}
          {eyebrow}
        </motion.p>
      )}
      <motion.h2 id={id} variants={blurIn()} className="text-display-md font-semibold">
        {title}
      </motion.h2>
      {description && (
        <motion.p variants={fadeIn('up')} className="mt-5 text-base text-muted sm:text-lg">
          {description}
        </motion.p>
      )}
    </motion.header>
  );
}

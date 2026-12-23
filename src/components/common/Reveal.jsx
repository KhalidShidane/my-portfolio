import { motion } from 'framer-motion';
import { fadeIn, VIEWPORT } from '@/animations';

/**
 * Scroll-triggered reveal wrapper.
 * <Reveal direction="left" delay={0.1}>...</Reveal>
 * Pass `variants` to override the default directional fade.
 */
export default function Reveal({
  as = 'div',
  direction = 'up',
  delay = 0,
  variants,
  viewport = VIEWPORT,
  className,
  children,
  ...props
}) {
  const MotionTag = motion[as] ?? motion.div;

  return (
    <MotionTag
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      variants={variants ?? fadeIn(direction, delay)}
      className={className}
      {...props}
    >
      {children}
    </MotionTag>
  );
}

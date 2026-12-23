import { cn } from '@/utils';
import Container from './Container';

/**
 * Page section with consistent vertical rhythm and an anchor id.
 * Pass `labelledBy` with the id of the section heading for accessibility.
 */
export default function Section({ id, labelledBy, className, containerClassName, children }) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn('relative py-20 sm:py-24 lg:py-32', className)}
    >
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}

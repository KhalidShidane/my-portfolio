import { cn } from '@/utils';

const PADDING = {
  none: '',
  sm: 'p-5',
  md: 'p-6 sm:p-8',
};

/**
 * Layered dark surface. `interactive` adds a hover lift and an accent border.
 * Use the `padding` prop (not className) to change padding, so utilities never conflict.
 */
export default function Card({
  as: Tag = 'div',
  interactive = false,
  padding = 'md',
  className,
  children,
  ...props
}) {
  return (
    <Tag
      className={cn(
        'relative rounded-2xl border border-line bg-surface/70 shadow-card backdrop-blur-sm',
        PADDING[padding],
        interactive &&
          'transition-all duration-500 ease-cinematic hover:-translate-y-1 hover:border-line-accent hover:bg-surface-raised/80',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

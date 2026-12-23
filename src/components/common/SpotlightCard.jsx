import { cn } from '@/utils';
import Card from './Card';

/**
 * Card with a soft radial glow that follows the pointer.
 * Uses CSS variables only — no React re-renders on mouse move.
 */
export default function SpotlightCard({ className, children, ...props }) {
  const onPointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  };

  return (
    <Card
      interactive
      onPointerMove={onPointerMove}
      className={cn('group/spot overflow-hidden', className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background:
            'radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), rgb(59 130 246 / 0.14), transparent 60%)',
        }}
      />
      <div className="relative h-full">{children}</div>
    </Card>
  );
}

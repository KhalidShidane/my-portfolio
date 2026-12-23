import { cn } from '@/utils';

/** Shimmering placeholder block. */
export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-xl bg-surface-raised/70', className)} />;
}

/** Generic card-shaped skeleton used while lists load. */
export function SkeletonCard({ media = false, lines = 3, className }) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-line bg-surface/60 shadow-card',
        className,
      )}
    >
      {media && <Skeleton className="aspect-16/10 rounded-none" />}
      <div className="space-y-3 p-6">
        <Skeleton className="h-5 w-2/3" />
        {Array.from({ length: lines }, (_, i) => (
          <Skeleton key={i} className={cn('h-3', i === lines - 1 ? 'w-1/2' : 'w-full')} />
        ))}
      </div>
    </div>
  );
}

/** Responsive grid of skeleton cards. */
export function SkeletonGrid({ count = 3, media, className }) {
  return (
    <div className={cn('grid gap-6 md:grid-cols-2 xl:grid-cols-3', className)}>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} media={media} />
      ))}
    </div>
  );
}

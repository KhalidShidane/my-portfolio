import { UserRound } from 'lucide-react';
import { profile } from '@/data/portfolioData';
import { cn, hasValue } from '@/utils';

const CONIC_RING =
  'absolute inset-[-50%] animate-spin-slow bg-[conic-gradient(from_0deg,transparent_0%,var(--color-accent)_15%,transparent_35%,var(--color-cyan)_60%,transparent_80%)]';

/**
 * Profile photo with an animated gradient ring.
 * - With `profile.image`: a circular frame (the photo is a circular portrait).
 * - Without: a clearly-labelled rectangular placeholder.
 */
export default function ProfileVisual({ className, priority = false }) {
  if (hasValue(profile.image)) {
    return (
      <div className={cn('relative aspect-square w-full', className)}>
        {/* Rotating conic ring, visible as a thin glowing border around the photo */}
        <div
          aria-hidden="true"
          className="absolute -inset-1 overflow-hidden rounded-full opacity-90"
        >
          <div className={CONIC_RING} />
        </div>
        <div className="relative h-full overflow-hidden rounded-full bg-deep ring-1 ring-line-accent">
          <img
            src={profile.image}
            alt={`Portrait of ${profile.name}`}
            width="800"
            height="800"
            decoding="async"
            // The hero copy is the largest element on first paint; the About copy can wait.
            fetchPriority={priority ? 'high' : 'auto'}
            loading={priority ? 'eager' : 'lazy'}
            className="h-full w-full object-cover"
          />
          {/* Soft cinematic vignette at the bottom edge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_40%,transparent_55%,rgb(5_10_24/0.55)_100%)]"
          />
        </div>
      </div>
    );
  }

  return (
    <div className={cn('relative aspect-4/5 w-full', className)}>
      <div
        aria-hidden="true"
        className="absolute -inset-px overflow-hidden rounded-[2rem] opacity-80"
      >
        <div className={CONIC_RING} />
      </div>

      <div className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden rounded-[2rem] bg-surface bg-[radial-gradient(circle_at_50%_35%,rgb(59_130_246/0.22),transparent_65%)] p-6 text-center">
        <div className="grid size-24 place-items-center rounded-full border border-line-accent bg-surface-raised shadow-glow">
          <UserRound aria-hidden="true" className="size-11 text-accent-bright" />
        </div>
        <div>
          <p className="font-display text-sm font-medium text-body">[Your photo]</p>
          <p className="mt-1 font-mono text-[11px] text-subtle">
            Set profile.image in portfolioData.js
          </p>
        </div>
      </div>
    </div>
  );
}

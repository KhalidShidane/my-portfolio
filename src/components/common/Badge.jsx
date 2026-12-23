import { cn } from '@/utils';

const TONES = {
  accent: 'border-accent/30 bg-accent/10 text-accent-bright',
  cyan: 'border-cyan/30 bg-cyan/10 text-cyan-bright',
  neutral: 'border-line-strong bg-surface text-muted',
  // Readable on top of any image (screenshots, certificates).
  overlay: 'border-line-strong bg-canvas/90 text-heading shadow-card backdrop-blur-md',
};

/** Small pill label for tech tags, statuses, etc. */
export default function Badge({ tone = 'neutral', className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

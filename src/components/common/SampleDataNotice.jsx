import { FlaskConical } from 'lucide-react';
import { cn } from '@/utils';

/**
 * Shown whenever seeded sample records (isSample: true) are on screen,
 * so sample content is never presented as real work.
 */
export default function SampleDataNotice({ items, className }) {
  if (!items?.some((item) => item.isSample)) return null;
  return (
    <p
      className={cn(
        'flex items-start gap-2.5 rounded-xl border border-dashed border-line-strong bg-surface/50 px-4 py-3 text-sm text-muted',
        className,
      )}
    >
      <FlaskConical aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-cyan" />
      <span>
        <strong className="font-medium text-body">Sample data.</strong> These entries come from the
        development seed and are placeholders — not real work or credentials.
      </span>
    </p>
  );
}

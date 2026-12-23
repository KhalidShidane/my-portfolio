import { CircleCheck, CircleDot, MailOpen } from 'lucide-react';
import { cn } from '@/utils';
import { MESSAGE_STATUS_LABELS } from '../utils/format';

// Status always ships with an icon + label — never colour alone.
const STYLES = {
  new: { icon: CircleDot, className: 'border-accent/40 bg-accent/12 text-accent-bright' },
  read: { icon: MailOpen, className: 'border-line-strong bg-surface text-muted' },
  resolved: { icon: CircleCheck, className: 'border-cyan/30 bg-cyan/10 text-cyan-bright' },
};

export default function StatusBadge({ status, className }) {
  const { icon: StatusIcon, className: tone } = STYLES[status] ?? STYLES.read;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tone,
        className,
      )}
    >
      <StatusIcon aria-hidden="true" className="size-3.5" />
      {MESSAGE_STATUS_LABELS[status] ?? status}
    </span>
  );
}

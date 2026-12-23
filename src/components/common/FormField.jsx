import { useId } from 'react';
import { CircleAlert } from 'lucide-react';
import { cn } from '@/utils';

const CONTROL =
  'w-full rounded-xl border bg-deep/70 px-4 py-3 text-body placeholder:text-subtle transition-colors duration-300 outline-none focus:border-accent focus:bg-deep focus:ring-4 focus:ring-accent/15';

/** Labelled input/textarea with accessible inline error messaging. */
export default function FormField({ label, name, as = 'input', error, className, ...props }) {
  const id = useId();
  const errorId = `${id}-error`;
  const Control = as;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-body">
        {label}
      </label>
      <Control
        id={id}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          CONTROL,
          as === 'textarea' && 'min-h-36 resize-y',
          error ? 'border-red-400/60' : 'border-line-strong',
        )}
        {...props}
      />
      {error && (
        <p id={errorId} className="mt-2 flex items-center gap-1.5 text-sm text-red-300">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/utils';

const VARIANTS = {
  // Centered modal (confirmations).
  modal:
    'm-auto w-[min(92vw,28rem)] rounded-2xl border border-line-strong bg-surface p-0 shadow-card',
  // Right-side drawer (forms).
  drawer:
    'm-0 ml-auto h-dvh max-h-dvh w-full max-w-2xl rounded-none border-l border-line-strong bg-deep p-0 sm:rounded-l-2xl',
};

/**
 * Accessible dialog on top of the native <dialog> element:
 * focus trapping, Escape to close, inert background and focus return come for free.
 */
export default function Dialog({
  open,
  onClose,
  title,
  description,
  variant = 'modal',
  role,
  children,
  footer,
  className,
}) {
  const ref = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      role={role}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(e) => {
        e.preventDefault(); // let React state drive closing
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()} // backdrop click
      className={cn(
        'text-body backdrop:bg-void/75 backdrop:backdrop-blur-sm open:flex open:flex-col',
        VARIANTS[variant],
        className,
      )}
    >
      <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
        <div>
          <h2 id={titleId} className="text-lg font-semibold">
            {title}
          </h2>
          {description && (
            <p id={descriptionId} className="mt-1 text-sm text-muted">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="-mr-2 grid size-9 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-raised hover:text-heading"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </header>
      {open && children && <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>}
      {open && footer && (
        <footer className="flex flex-wrap justify-end gap-3 border-t border-line px-6 py-4">
          {footer}
        </footer>
      )}
    </dialog>
  );
}

import { useCallback, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { cn } from '@/utils';
import { ToastContext } from '../../context/contexts';

const TONES = {
  success: { icon: CircleCheck, className: 'border-cyan/30 text-cyan' },
  error: { icon: CircleAlert, className: 'border-red-400/40 text-red-300' },
  info: { icon: Info, className: 'border-line-accent text-accent-bright' },
};
const DURATION_MS = 4500;

/** Toast notifications. Errors are announced assertively, the rest politely. */
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const notify = useCallback(
    (message, { tone = 'success' } = {}) => {
      nextId.current += 1;
      const id = nextId.current;
      setToasts((list) => [...list.slice(-3), { id, message, tone }]);
      setTimeout(() => dismiss(id), tone === 'error' ? DURATION_MS * 1.6 : DURATION_MS);
    },
    [dismiss],
  );

  return (
    <ToastContext value={notify}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-4 left-4 z-[500] flex flex-col items-end gap-2 sm:left-auto">
        <AnimatePresence initial={false}>
          {toasts.map(({ id, message, tone }) => {
            const { icon: ToneIcon, className } = TONES[tone] ?? TONES.info;
            return (
              <motion.div
                key={id}
                layout
                role={tone === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40 }}
                className={cn(
                  'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border bg-surface-raised px-4 py-3 text-sm shadow-card',
                  className,
                )}
              >
                <ToneIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <p className="flex-1 text-body">{message}</p>
                <button
                  type="button"
                  onClick={() => dismiss(id)}
                  aria-label="Dismiss notification"
                  className="-m-1 rounded p-1 text-muted hover:text-heading"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}

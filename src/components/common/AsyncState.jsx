import { useEffect, useRef } from 'react';
import { CircleAlert, Inbox, RotateCw } from 'lucide-react';
import { scheduleScrollTriggerRefresh } from '@/animations';
import Button from './Button';
import Card from './Card';

function StatePanel({ icon: StateIcon, tone = 'muted', title, message, action, role }) {
  return (
    <Card role={role} className="flex flex-col items-center py-14 text-center">
      <span
        className={`grid size-14 place-items-center rounded-full ring-1 ${
          tone === 'error'
            ? 'bg-red-400/10 text-red-300 ring-red-400/30'
            : 'bg-accent/10 text-accent-bright ring-line-accent'
        }`}
      >
        <StateIcon aria-hidden="true" className="size-6" />
      </span>
      <p className="mt-5 font-display text-lg font-semibold text-heading">{title}</p>
      {message && <p className="mt-2 max-w-md text-sm text-muted">{message}</p>}
      {action && <div className="mt-6">{action}</div>}
    </Card>
  );
}

/**
 * Renders loading / error / empty states for an API resource, or `children` when ready.
 * Also refreshes GSAP ScrollTriggers once content changes the page height.
 */
export default function AsyncState({
  status,
  error,
  onRetry,
  isEmpty = false,
  label,
  emptyTitle,
  emptyMessage,
  skeleton,
  children,
}) {
  // Recalculate ScrollTrigger positions only when content actually replaced a
  // loading skeleton. (Refreshing on a cached mount would interrupt in-progress
  // smooth scrolls, because refresh() saves and restores the scroll position.)
  const previousStatus = useRef(status);
  useEffect(() => {
    const wasLoading = previousStatus.current === 'loading';
    previousStatus.current = status;
    if (!wasLoading || status === 'loading') return undefined;
    scheduleScrollTriggerRefresh();
    return undefined;
  }, [status]);

  if (status === 'loading') {
    return (
      <div aria-busy="true">
        <span className="sr-only" role="status">
          Loading {label}…
        </span>
        <div aria-hidden="true">{skeleton}</div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <StatePanel
        role="alert"
        tone="error"
        icon={CircleAlert}
        title={`Couldn't load ${label}`}
        message={error?.message}
        action={
          onRetry && (
            <Button variant="secondary" icon={RotateCw} iconPosition="left" onClick={onRetry}>
              Try again
            </Button>
          )
        }
      />
    );
  }

  if (isEmpty) {
    return (
      <StatePanel
        icon={Inbox}
        title={emptyTitle ?? `No ${label} yet`}
        message={emptyMessage ?? 'Check back soon.'}
      />
    );
  }

  return children;
}

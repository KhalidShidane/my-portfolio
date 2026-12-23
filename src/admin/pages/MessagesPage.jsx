import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Mail,
  MailOpen,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { AsyncState, Button, Card, Skeleton } from '@/components/common';
import { adminApi } from '@/services/adminApi';
import { cn } from '@/utils';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAdminData, useConfirm, useInbox, useToast } from '../hooks';
import { formatDateTime, formatRelative } from '../utils/format';

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'new', label: 'Unread' },
  { value: 'read', label: 'Read' },
  { value: 'resolved', label: 'Resolved' },
];
const PAGE_SIZE = 15;

function ListSkeleton() {
  return (
    <Card padding="none" className="divide-y divide-line">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="space-y-2 px-5 py-4">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </Card>
  );
}

function MessageDetail({ message, onStatus, onDelete, onBack, busy }) {
  const replyHref = `mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`;
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="border-b border-line px-6 py-5">
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-heading lg:hidden"
        >
          <ArrowLeft aria-hidden="true" className="size-4" /> Back to inbox
        </button>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-xl font-semibold break-words">{message.subject}</h2>
          <StatusBadge status={message.status} />
        </div>
        <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          <dt className="text-subtle">From</dt>
          <dd className="text-body">{message.name}</dd>
          <dt className="text-subtle">Email</dt>
          <dd>
            <a
              href={`mailto:${message.email}`}
              className="break-all text-cyan hover:text-cyan-bright"
            >
              {message.email}
            </a>
          </dd>
          <dt className="text-subtle">Received</dt>
          <dd className="text-body">
            <time dateTime={message.createdAt}>{formatDateTime(message.createdAt)}</time>
          </dd>
        </dl>
      </div>

      {/* Rendered as plain text — React escapes it, so message content can never inject HTML. */}
      <p className="px-6 py-6 text-sm leading-relaxed whitespace-pre-wrap text-body">
        {message.message}
      </p>

      <div className="flex flex-wrap gap-2 border-t border-line px-6 py-4">
        <Button href={replyHref} size="sm" icon={Mail} iconPosition="left">
          Reply by email
        </Button>
        {message.status === 'new' ? (
          <Button
            size="sm"
            variant="secondary"
            icon={MailOpen}
            iconPosition="left"
            disabled={busy}
            onClick={() => onStatus('read')}
          >
            Mark as read
          </Button>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            icon={Mail}
            iconPosition="left"
            disabled={busy}
            onClick={() => onStatus('new')}
          >
            Mark as unread
          </Button>
        )}
        {message.status === 'resolved' ? (
          <Button
            size="sm"
            variant="secondary"
            icon={RotateCcw}
            iconPosition="left"
            disabled={busy}
            onClick={() => onStatus('read')}
          >
            Reopen
          </Button>
        ) : (
          <Button
            size="sm"
            variant="secondary"
            icon={CircleCheck}
            iconPosition="left"
            disabled={busy}
            onClick={() => onStatus('resolved')}
          >
            Mark resolved
          </Button>
        )}
        <Button
          size="sm"
          variant="danger-ghost"
          icon={Trash2}
          iconPosition="left"
          disabled={busy}
          onClick={onDelete}
          className="ml-auto"
        >
          Delete
        </Button>
      </div>
    </Card>
  );
}

export default function MessagesPage() {
  const notify = useToast();
  const confirm = useConfirm();
  const { refreshUnread } = useInbox();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);

  // Debounce the search box.
  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [search]);

  const key = `messages:${filter}:${query}:${page}`;
  const { status, data, error, reload, setData } = useAdminData(key, () =>
    adminApi.messages.list({
      status: filter === 'all' ? undefined : filter,
      q: query || undefined,
      page,
      limit: PAGE_SIZE,
    }),
  );
  const messages = data?.data ?? [];
  const meta = data?.meta;

  const replaceInList = (updated) =>
    setData(
      (env) => env && { ...env, data: env.data.map((m) => (m.id === updated.id ? updated : m)) },
    );

  const changeStatus = async (message, next, { silent = false } = {}) => {
    setBusy(true);
    try {
      const updated = await adminApi.messages.setStatus(message.id, next);
      setSelected(updated);
      replaceInList(updated);
      refreshUnread();
      if (!silent) {
        const labels = {
          new: 'marked as unread',
          read: 'marked as read',
          resolved: 'marked as resolved',
        };
        notify(`Message ${labels[next]}.`);
      }
    } catch (err) {
      notify(err.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const open = (message) => {
    setSelected(message);
    // Opening an unread message marks it as read.
    if (message.status === 'new') changeStatus(message, 'read', { silent: true });
  };

  // Deep link from the dashboard: /admin/messages?id=…
  const deepLinkId = searchParams.get('id');
  useEffect(() => {
    if (!deepLinkId) return;
    adminApi.messages
      .get(deepLinkId)
      .then((message) => {
        setSearchParams({}, { replace: true });
        open(message);
      })
      .catch(() => notify('That message could not be found.', { tone: 'error' }));
    // Run once per deep link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deepLinkId]);

  const remove = async (message) => {
    const ok = await confirm({
      title: 'Delete this message?',
      message: `The message from ${message.name} (“${message.subject}”) will be permanently deleted.`,
      confirmLabel: 'Delete message',
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      await adminApi.messages.remove(message.id);
      setSelected(null);
      notify('Message deleted.');
      refreshUnread();
      reload();
    } catch (err) {
      notify(err.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const changeFilter = (value) => {
    setFilter(value);
    setPage(1);
  };

  return (
    <>
      <title>Messages | Admin</title>
      <PageHeader title="Messages" description="Messages sent through the contact form." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        {/* Inbox list (hidden on mobile while a message is open) */}
        <div className={cn(selected && 'hidden lg:block')}>
          <div role="group" aria-label="Filter messages" className="mb-3 flex flex-wrap gap-2">
            {FILTERS.map(({ value, label }) => (
              <button
                key={value}
                type="button"
                aria-pressed={filter === value}
                onClick={() => changeFilter(value)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-sm transition-colors',
                  filter === value
                    ? 'border-accent-solid bg-accent-solid text-white'
                    : 'border-line-strong text-muted hover:text-heading',
                )}
              >
                {label}
                {meta?.counts && (
                  <span className="ml-1.5 tabular-nums opacity-80">
                    {meta.counts[value === 'all' ? 'all' : value]}
                  </span>
                )}
              </button>
            ))}
          </div>

          <label className="relative mb-4 block">
            <span className="sr-only">Search messages</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, email or subject…"
              maxLength={100}
              className="w-full rounded-xl border border-line-strong bg-deep/70 py-2.5 pr-3 pl-10 text-sm text-body outline-none placeholder:text-subtle focus:border-accent focus:ring-4 focus:ring-accent/15"
            />
          </label>

          <AsyncState
            status={status === 'loading' && data ? 'success' : status}
            error={error}
            onRetry={reload}
            isEmpty={messages.length === 0}
            label="messages"
            emptyTitle={query || filter !== 'all' ? 'No matching messages' : 'Your inbox is empty'}
            emptyMessage={
              query || filter !== 'all'
                ? 'Try a different filter or search.'
                : 'Messages sent through the contact form will appear here.'
            }
            skeleton={<ListSkeleton />}
          >
            <Card
              padding="none"
              className={cn('overflow-hidden', status === 'loading' && 'opacity-60')}
            >
              <ul className="divide-y divide-line" aria-label="Messages">
                {messages.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => open(m)}
                      aria-current={selected?.id === m.id ? 'true' : undefined}
                      className={cn(
                        'flex w-full items-start gap-3 px-5 py-4 text-left transition-colors hover:bg-surface-raised/50',
                        selected?.id === m.id && 'bg-accent/10',
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-1.5 size-2 shrink-0 rounded-full',
                          m.status === 'new' ? 'bg-accent' : 'bg-transparent',
                        )}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-3">
                          <span
                            className={cn(
                              'truncate text-sm',
                              m.status === 'new' ? 'font-semibold text-heading' : 'text-body',
                            )}
                          >
                            {m.name}
                          </span>
                          <span className="shrink-0 text-xs text-subtle">
                            {formatRelative(m.createdAt)}
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate text-sm text-muted">
                          {m.subject}
                        </span>
                        {m.status !== 'new' && <StatusBadge status={m.status} className="mt-2" />}
                        {m.status === 'new' && <span className="sr-only">Unread</span>}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Card>

            {meta && meta.totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-4 flex items-center justify-between text-sm text-muted"
              >
                <Button
                  size="sm"
                  variant="secondary"
                  icon={ChevronLeft}
                  iconPosition="left"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <span>
                  Page {meta.page} of {meta.totalPages}
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={ChevronRight}
                  disabled={page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </nav>
            )}
          </AsyncState>
        </div>

        {/* Detail */}
        <div className={cn(!selected && 'hidden lg:block')}>
          {selected ? (
            <MessageDetail
              message={selected}
              busy={busy}
              onBack={() => setSelected(null)}
              onStatus={(next) => changeStatus(selected, next)}
              onDelete={() => remove(selected)}
            />
          ) : (
            <Card className="grid min-h-80 place-items-center text-center">
              <div>
                <MailOpen aria-hidden="true" className="mx-auto size-8 text-subtle" />
                <p className="mt-3 text-sm text-muted">Select a message to read it.</p>
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

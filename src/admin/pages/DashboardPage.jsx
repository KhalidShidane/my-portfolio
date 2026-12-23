import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  FlaskConical,
  FolderKanban,
  GraduationCap,
  Inbox,
  MailOpen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { AsyncState, Button, Card, Skeleton } from '@/components/common';
import { adminApi } from '@/services/adminApi';
import { invalidateResources } from '@/services/resourceStore';
import MessagesChart from '../components/MessagesChart';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAdminData, useAuth, useConfirm, useInbox, useToast } from '../hooks';
import { formatRelative, MESSAGE_STATUS_LABELS, pluralize } from '../utils/format';

const ACTIVITY_ICONS = {
  created: Plus,
  updated: Pencil,
  deleted: Trash2,
  'status-changed': MailOpen,
};
const ACTIVITY_VERBS = { created: 'Created', updated: 'Updated', deleted: 'Deleted' };

function StatCard({ to, icon: StatIcon, label, value, detail }) {
  return (
    <Link
      to={to}
      className="group rounded-2xl border border-line bg-surface/70 p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-line-accent"
    >
      <div className="flex items-center justify-between">
        <span className="grid size-10 place-items-center rounded-xl bg-linear-to-br from-accent/25 to-cyan/10 text-cyan ring-1 ring-line-accent">
          <StatIcon aria-hidden="true" className="size-5" />
        </span>
        <ArrowRight
          aria-hidden="true"
          className="size-4 text-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-cyan"
        />
      </div>
      <p className="mt-4 font-display text-3xl font-semibold text-heading tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted">
        {label}
        {detail && <span className="text-subtle"> · {detail}</span>}
      </p>
    </Link>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

function SampleDataCard({ count, onRemoved }) {
  const confirm = useConfirm();
  const notify = useToast();
  const [busy, setBusy] = useState(false);

  const remove = async () => {
    const ok = await confirm({
      title: 'Remove all sample data?',
      message: `${pluralize(count, 'sample record')} created by the development seed will be deleted. Your own content is not affected.`,
      confirmLabel: 'Remove sample data',
      danger: true,
    });
    if (!ok) return;
    setBusy(true);
    try {
      const { total } = await adminApi.deleteSampleData();
      invalidateResources(['projects', 'project:', 'skills', 'experience', 'education']);
      notify(`${pluralize(total, 'sample record')} removed.`);
      onRemoved();
    } catch (err) {
      notify(err.message, { tone: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card padding="sm" className="mb-6 flex flex-wrap items-center gap-4 border-dashed">
      <FlaskConical aria-hidden="true" className="size-5 shrink-0 text-cyan" />
      <p className="flex-1 text-sm text-muted">
        <strong className="font-medium text-body">{pluralize(count, 'sample record')}</strong> from
        the development seed {count === 1 ? 'is' : 'are'} still published. Replace or remove them
        before launch.
      </p>
      <Button
        size="sm"
        variant="secondary"
        icon={Trash2}
        iconPosition="left"
        onClick={remove}
        disabled={busy}
      >
        Remove sample data
      </Button>
    </Card>
  );
}

export default function DashboardPage() {
  const { admin } = useAuth();
  const { refreshUnread } = useInbox();
  const { status, data, error, reload } = useAdminData('stats', adminApi.stats);

  return (
    <>
      <title>Dashboard | Admin</title>
      <PageHeader
        title="Dashboard"
        description={`Welcome back${admin?.name ? `, ${admin.name}` : ''}. Here is what is on your site right now.`}
      />

      <AsyncState
        status={status === 'loading' && data ? 'success' : status}
        error={error}
        onRetry={reload}
        label="dashboard statistics"
        skeleton={<DashboardSkeleton />}
      >
        {data && (
          <>
            {data.counts.sampleRecords > 0 && (
              <SampleDataCard
                count={data.counts.sampleRecords}
                onRemoved={() => {
                  reload();
                  refreshUnread();
                }}
              />
            )}

            <section
              aria-label="Totals"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5"
            >
              <StatCard
                to="/admin/projects"
                icon={FolderKanban}
                label="Projects"
                value={data.counts.projects}
                detail={`${data.counts.featuredProjects} featured`}
              />
              <StatCard
                to="/admin/skills"
                icon={Sparkles}
                label="Skills"
                value={data.counts.skills}
              />
              <StatCard
                to="/admin/experience"
                icon={Briefcase}
                label="Experience records"
                value={data.counts.experience}
              />
              <StatCard
                to="/admin/education"
                icon={GraduationCap}
                label="Education records"
                value={data.counts.education}
              />
              <StatCard
                to="/admin/messages"
                icon={Inbox}
                label="Messages"
                value={data.counts.messages}
                detail={`${data.counts.unreadMessages} unread`}
              />
            </section>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="text-base font-semibold">Messages received · last 14 days</h2>
                  <p className="text-sm text-muted tabular-nums">
                    {pluralize(
                      data.messagesPerDay.reduce((s, d) => s + d.count, 0),
                      'message',
                    )}
                  </p>
                </div>
                <MessagesChart data={data.messagesPerDay} />
              </Card>

              <Card>
                <h2 className="mb-5 text-base font-semibold">Inbox status</h2>
                <ul className="space-y-3">
                  {Object.entries(data.messagesByStatus).map(([key, count]) => (
                    <li key={key} className="flex items-center justify-between">
                      <StatusBadge status={key} />
                      <span className="font-display text-lg text-heading tabular-nums">
                        {count}
                        <span className="sr-only"> {MESSAGE_STATUS_LABELS[key].toLowerCase()}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <Button
                  to="/admin/messages"
                  variant="secondary"
                  size="sm"
                  icon={ArrowRight}
                  className="mt-6 w-full"
                >
                  Open inbox
                </Button>
              </Card>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card padding="none">
                <h2 className="border-b border-line px-6 py-4 text-base font-semibold">
                  Recent messages
                </h2>
                {data.recentMessages.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-muted">No messages yet.</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {data.recentMessages.map((m) => (
                      <li key={m.id}>
                        <Link
                          to={`/admin/messages?id=${m.id}`}
                          className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-surface-raised/50"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-heading">{m.subject}</p>
                            <p className="truncate text-xs text-subtle">
                              {m.name} · {formatRelative(m.createdAt)}
                            </p>
                          </div>
                          <StatusBadge status={m.status} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>

              <Card padding="none">
                <h2 className="border-b border-line px-6 py-4 text-base font-semibold">
                  Recent content updates
                </h2>
                {data.recentActivity.length === 0 ? (
                  <p className="px-6 py-10 text-center text-sm text-muted">
                    Changes you make in the dashboard will appear here.
                  </p>
                ) : (
                  <ul className="divide-y divide-line">
                    {data.recentActivity.map((a) => {
                      const ActionIcon = ACTIVITY_ICONS[a.action] ?? Pencil;
                      return (
                        <li key={a.id} className="flex items-center gap-4 px-6 py-3.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-surface-overlay text-muted">
                            <ActionIcon aria-hidden="true" className="size-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm text-body">
                              <span className="text-muted">
                                {a.action === 'status-changed'
                                  ? 'Message status:'
                                  : `${ACTIVITY_VERBS[a.action]} ${a.resource.replace('-', ' ')}:`}
                              </span>{' '}
                              {a.label}
                            </p>
                            <p className="text-xs text-subtle">{formatRelative(a.createdAt)}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Card>
            </div>
          </>
        )}
      </AsyncState>
    </>
  );
}

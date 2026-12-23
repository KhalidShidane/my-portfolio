import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { AsyncState, Button, Card, Skeleton } from '@/components/common';
import { invalidateResources } from '@/services/resourceStore';
import { cn } from '@/utils';
import ResourceForm from '../components/form/ResourceForm';
import PageHeader from '../components/PageHeader';
import { useAdminData, useConfirm, useToast } from '../hooks';
import { pluralize } from '../utils/format';

const matches = (item, keys, term) =>
  keys.some((key) => {
    const value = item[key];
    const text = Array.isArray(value) ? value.join(' ') : String(value ?? '');
    return text.toLowerCase().includes(term);
  });

function TableSkeleton() {
  return (
    <Card padding="none" className="divide-y divide-line">
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-4 w-1/5" />
          <Skeleton className="ml-auto h-8 w-20" />
        </div>
      ))}
    </Card>
  );
}

const IconButton = ({ label, icon: ButtonIcon, onClick, className, pressed }) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={label}
    title={label}
    aria-pressed={pressed}
    className={cn(
      'grid size-9 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-raised hover:text-heading',
      className,
    )}
  >
    <ButtonIcon aria-hidden="true" className="size-4" />
  </button>
);

/** Generic CRUD screen driven by a RESOURCES config entry. */
export default function ResourcePage({ config }) {
  const { title, singular, description, schema, api, publicKeys, searchKeys, columns } = config;
  const notify = useToast();
  const confirm = useConfirm();
  const { status, data, error, reload, setData } = useAdminData(title, api.list);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null); // null | 'new' | record

  const items = useMemo(() => data ?? [], [data]);
  const term = query.trim().toLowerCase();
  const visible = term ? items.filter((item) => matches(item, searchKeys, term)) : items;
  const labelOf = (item) => item[schema.labelField];

  const afterChange = () => invalidateResources(publicKeys);

  const save = async (payload) => {
    if (editing === 'new') {
      const created = await api.create(payload);
      setData((list) => [...(list ?? []), created]);
      notify(`“${labelOf(created)}” was created.`);
    } else {
      const updated = await api.update(editing.id, payload);
      setData((list) => list.map((item) => (item.id === updated.id ? updated : item)));
      notify(`“${labelOf(updated)}” was updated.`);
    }
    afterChange();
    setEditing(null);
    reload(); // re-sync ordering from the server
  };

  const remove = async (item) => {
    const ok = await confirm({
      title: `Delete this ${singular}?`,
      message: `“${labelOf(item)}” will be permanently removed from the website. This cannot be undone.`,
      confirmLabel: 'Delete',
      danger: true,
    });
    if (!ok) return;
    try {
      await api.remove(item.id);
      setData((list) => list.filter((i) => i.id !== item.id));
      afterChange();
      notify(`“${labelOf(item)}” was deleted.`);
    } catch (err) {
      notify(err.message, { tone: 'error' });
    }
  };

  const toggleFeatured = async (item) => {
    try {
      const updated = await api.update(item.id, { featured: !item.featured });
      setData((list) => list.map((i) => (i.id === updated.id ? updated : i)));
      afterChange();
      notify(
        updated.featured
          ? `“${updated.title}” is now featured.`
          : `“${updated.title}” is no longer featured.`,
      );
    } catch (err) {
      notify(err.message, { tone: 'error' });
    }
  };

  return (
    <>
      <title>{`${title} | Admin`}</title>
      <PageHeader
        title={title}
        description={description}
        actions={
          <Button icon={Plus} iconPosition="left" onClick={() => setEditing('new')}>
            Add {singular}
          </Button>
        }
      />

      <AsyncState
        status={status === 'loading' && data ? 'success' : status}
        error={error}
        onRetry={reload}
        isEmpty={items.length === 0}
        label={title.toLowerCase()}
        emptyTitle={`No ${title.toLowerCase()} yet`}
        emptyMessage={`Add your first ${singular} — it will appear on the public site right away.`}
        skeleton={<TableSkeleton />}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <label className="relative w-full max-w-sm">
            <span className="sr-only">Search {title.toLowerCase()}</span>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-subtle"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${title.toLowerCase()}…`}
              className="w-full rounded-xl border border-line-strong bg-deep/70 py-2.5 pr-3 pl-10 text-sm text-body outline-none placeholder:text-subtle focus:border-accent focus:ring-4 focus:ring-accent/15"
            />
          </label>
          <p className="text-sm text-subtle" aria-live="polite">
            {term ? `${visible.length} of ${items.length}` : pluralize(items.length, singular)}
          </p>
        </div>

        <Card padding="none" className="overflow-hidden">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="border-b border-line bg-surface-raised/40 text-xs tracking-wide text-subtle uppercase">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    scope="col"
                    className={cn('px-5 py-3 font-medium', col.className)}
                  >
                    {col.label}
                  </th>
                ))}
                <th scope="col" className="px-5 py-3 text-right font-medium">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {visible.map((item) => (
                <tr key={item.id} className="transition-colors hover:bg-surface-raised/40">
                  {columns.map((col, i) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-5 py-3.5',
                        i === 0 ? 'w-full max-w-0' : 'whitespace-nowrap',
                        col.className,
                      )}
                    >
                      {col.render ? col.render(item) : item[col.key]}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {config.featuredToggle && (
                      <IconButton
                        label={
                          item.featured ? `Unfeature ${labelOf(item)}` : `Feature ${labelOf(item)}`
                        }
                        icon={Star}
                        pressed={item.featured}
                        onClick={() => toggleFeatured(item)}
                        className={item.featured ? 'text-cyan [&_svg]:fill-current' : undefined}
                      />
                    )}
                    <IconButton
                      label={`Edit ${labelOf(item)}`}
                      icon={Pencil}
                      onClick={() => setEditing(item)}
                    />
                    <IconButton
                      label={`Delete ${labelOf(item)}`}
                      icon={Trash2}
                      onClick={() => remove(item)}
                      className="hover:text-red-300"
                    />
                  </td>
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td colSpan={columns.length + 1} className="px-5 py-10 text-center text-muted">
                    No {title.toLowerCase()} match “{query}”.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Card>
      </AsyncState>

      <ResourceForm
        key={editing === 'new' ? 'new' : (editing?.id ?? 'closed')}
        open={editing !== null}
        schema={schema}
        record={editing === 'new' ? null : editing}
        title={editing === 'new' ? `Add ${singular}` : `Edit ${singular}`}
        onClose={() => setEditing(null)}
        onSubmit={save}
      />
    </>
  );
}

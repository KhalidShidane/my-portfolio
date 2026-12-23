import { useState } from 'react';
import { CircleAlert, X } from 'lucide-react';
import { TAG_SEPARATORS } from '@shared/validateContent';
import { cn } from '@/utils';
import { controlBorder } from './fieldStyles';

/** Label + control + help + error, with ids wired for screen readers. */
export function FieldShell({ id, label, required, help, error, children, className }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-body">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-300">
            *
          </span>
        )}
      </label>
      {children}
      {help && !error && (
        <p id={`${id}-help`} className="mt-1.5 text-xs text-subtle">
          {help}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-center gap-1.5 text-xs text-red-300">
          <CircleAlert aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/** On/off switch. */
export function Toggle({ id, checked, onChange, label, ...aria }) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 rounded-xl text-sm text-body"
      {...aria}
    >
      <span
        aria-hidden="true"
        className={cn(
          'relative h-6 w-11 rounded-full border transition-colors',
          checked ? 'border-accent bg-accent' : 'border-line-strong bg-surface-overlay',
        )}
      >
        <span
          className={cn(
            'absolute top-0.5 size-4.5 rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-5.5' : 'translate-x-0.5',
          )}
        />
      </span>
      {label}
    </button>
  );
}

/** Chip-style list input: Enter or comma adds, Backspace on empty removes the last chip. */
export function TagsInput({ id, value = [], onChange, error, placeholder, ...aria }) {
  const [draft, setDraft] = useState('');

  const add = (text) => {
    const items = text
      .split(TAG_SEPARATORS)
      .map((t) => t.trim())
      .filter(Boolean);
    if (!items.length) return;
    onChange([...new Set([...value, ...items])]);
    setDraft('');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',' || e.key === ';') {
      e.preventDefault();
      add(draft);
    } else if (e.key === 'Backspace' && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 rounded-xl border bg-deep/70 px-2.5 py-2 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15',
        controlBorder(error),
      )}
    >
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-lg bg-surface-overlay px-2 py-1 text-xs text-body"
        >
          {tag}
          <button
            type="button"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            aria-label={`Remove ${tag}`}
            className="rounded text-muted hover:text-heading"
          >
            <X aria-hidden="true" className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => {
          // Typing or pasting a list ("React, Node.js") turns it into separate tags.
          const text = e.target.value;
          if (TAG_SEPARATORS.test(text)) add(text);
          else setDraft(text);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => add(draft)}
        placeholder={value.length ? '' : placeholder}
        className="min-w-32 flex-1 bg-transparent px-1 py-1 text-sm text-body outline-none placeholder:text-subtle"
        {...aria}
      />
    </div>
  );
}

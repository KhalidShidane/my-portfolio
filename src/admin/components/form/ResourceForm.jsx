import { useId, useMemo, useState } from 'react';
import { LoaderCircle, Save } from 'lucide-react';
import { defaultValues } from '@shared/contentSchemas';
import { validateContent } from '@shared/validateContent';
import { Button } from '@/components/common';
import { cn } from '@/utils';
import Dialog from '../Dialog';
import { useConfirm } from '../../hooks';
import { FieldShell, TagsInput, Toggle } from './FieldControls';
import FileUploadField from './FileUploadField';
import { CONTROL, controlBorder, describedBy } from './fieldStyles';

const FULL_WIDTH = new Set(['textarea', 'tags', 'lines']);

/** Record → form state (lines become multi-line text, null numbers become ''). */
function toFormValues(schema, record) {
  const base = { ...defaultValues(schema), ...record };
  return Object.fromEntries(
    Object.entries(schema.fields).map(([name, spec]) => {
      const value = base[name];
      if (spec.type === 'lines') return [name, (value ?? []).join('\n')];
      if (spec.type === 'number' || spec.type === 'url') return [name, value ?? ''];
      return [name, value ?? ''];
    }),
  );
}

/** Form state → API payload. */
function toPayload(schema, values) {
  return Object.fromEntries(
    Object.entries(schema.fields).map(([name, spec]) => {
      const value = values[name];
      if (spec.type === 'lines') return [name, value.split('\n')];
      if (spec.type === 'number')
        return [name, value === '' ? (spec.nullable ? null : 0) : Number(value)];
      if (spec.type === 'url') return [name, value === '' ? null : value];
      return [name, value];
    }),
  );
}

/**
 * Schema-driven create/edit form in a side drawer.
 * Validates with the same rules as the API (shared/validateContent.js) and
 * maps server-side field errors (400/409) back onto the fields.
 */
export default function ResourceForm({ open, schema, record, title, onClose, onSubmit }) {
  const formId = useId();
  const confirm = useConfirm();
  const initial = useMemo(() => toFormValues(schema, record ?? {}), [schema, record]);
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // Reset when a different record is opened.
  const [lastInitial, setLastInitial] = useState(initial);
  if (lastInitial !== initial) {
    setLastInitial(initial);
    setValues(initial);
    setErrors({});
  }

  const dirty = JSON.stringify(values) !== JSON.stringify(initial);
  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    if (errors[name]) setErrors(({ [name]: _removed, ...rest }) => rest);
  };

  const requestClose = async () => {
    if (saving) return;
    if (
      dirty &&
      !(await confirm({
        title: 'Discard unsaved changes?',
        message: 'Your edits to this form will be lost.',
        confirmLabel: 'Discard',
        danger: true,
      }))
    )
      return;
    onClose();
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = toPayload(schema, values);
    const { errors: clientErrors } = validateContent(schema, payload);
    if (Object.keys(clientErrors).length) {
      setErrors(clientErrors);
      document.getElementById(`${formId}-${Object.keys(clientErrors)[0]}`)?.focus();
      return;
    }
    setSaving(true);
    try {
      await onSubmit(payload);
    } catch (err) {
      if (err.details) setErrors(err.details);
      else setErrors({ _form: err.message });
    } finally {
      setSaving(false);
    }
  };

  const renderControl = (name, spec) => {
    const id = `${formId}-${name}`;
    const error = errors[name];
    const aria = describedBy(id, spec.help, error);
    const common = { id, name, ...aria };

    switch (spec.type) {
      case 'textarea':
        return (
          <textarea
            {...common}
            rows={spec.rows ?? 4}
            maxLength={spec.max}
            value={values[name]}
            onChange={(e) => set(name, e.target.value)}
            className={cn(CONTROL, controlBorder(error), 'resize-y')}
          />
        );
      case 'lines':
        return (
          <textarea
            {...common}
            rows={4}
            value={values[name]}
            onChange={(e) => set(name, e.target.value)}
            className={cn(CONTROL, controlBorder(error), 'resize-y')}
          />
        );
      case 'select':
        return (
          <select
            {...common}
            value={values[name]}
            onChange={(e) => set(name, e.target.value)}
            className={cn(CONTROL, controlBorder(error))}
          >
            <option value="">Select…</option>
            {spec.options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        );
      case 'boolean':
        return (
          <Toggle
            {...aria}
            id={id}
            checked={Boolean(values[name])}
            onChange={(v) => set(name, v)}
            label={values[name] ? 'Yes' : 'No'}
          />
        );
      case 'url':
        if (spec.upload) {
          return (
            <FileUploadField
              {...aria}
              kind={spec.upload}
              id={id}
              value={values[name]}
              error={error}
              onChange={(v) => set(name, v)}
            />
          );
        }
        return (
          <input
            {...common}
            type="url"
            value={values[name]}
            onChange={(e) => set(name, e.target.value)}
            className={cn(CONTROL, controlBorder(error))}
          />
        );
      case 'tags':
        return (
          <TagsInput
            {...aria}
            id={id}
            value={values[name]}
            error={error}
            onChange={(v) => set(name, v)}
            placeholder="Type and press Enter"
          />
        );
      case 'number':
        return (
          <input
            {...common}
            type="number"
            inputMode="numeric"
            min={spec.min}
            max={spec.max}
            step={spec.integer ? 1 : 'any'}
            value={values[name]}
            onChange={(e) => set(name, e.target.value)}
            className={cn(CONTROL, controlBorder(error))}
          />
        );
      default:
        return (
          <input
            {...common}
            type={spec.type === 'url' ? 'url' : 'text'}
            maxLength={spec.max}
            value={values[name]}
            onChange={(e) => set(name, e.target.value)}
            className={cn(CONTROL, controlBorder(error))}
          />
        );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={requestClose}
      variant="drawer"
      title={title}
      description="Fields marked * are required."
      footer={
        <>
          <Button variant="secondary" onClick={requestClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            form={formId}
            icon={saving ? LoaderCircle : Save}
            iconPosition="left"
            disabled={saving}
            className={saving ? '[&_svg]:animate-spin' : undefined}
          >
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </>
      }
    >
      <form id={formId} noValidate onSubmit={submit} aria-busy={saving}>
        {errors._form && (
          <p
            role="alert"
            className="mb-5 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-200"
          >
            {errors._form}
          </p>
        )}
        <fieldset disabled={saving} className="grid gap-5 sm:grid-cols-2">
          {Object.entries(schema.fields).map(([name, spec]) => (
            <FieldShell
              key={name}
              id={`${formId}-${name}`}
              label={spec.label}
              required={spec.required}
              help={spec.help}
              error={errors[name]}
              className={FULL_WIDTH.has(spec.type) || spec.upload ? 'sm:col-span-2' : undefined}
            >
              {renderControl(name, spec)}
            </FieldShell>
          ))}
        </fieldset>
      </form>
    </Dialog>
  );
}

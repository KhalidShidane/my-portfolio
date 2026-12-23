/** Shared form-control styling + aria helpers for admin forms. */

export const CONTROL =
  'w-full rounded-xl border bg-deep/70 px-3.5 py-2.5 text-sm text-body placeholder:text-subtle transition-colors outline-none focus:border-accent focus:ring-4 focus:ring-accent/15 disabled:opacity-60';
export const controlBorder = (error) => (error ? 'border-red-400/60' : 'border-line-strong');

/** aria props connecting a control to its help/error text. */
export const describedBy = (id, help, error) => ({
  'aria-invalid': Boolean(error),
  'aria-describedby': error ? `${id}-error` : help ? `${id}-help` : undefined,
});

/**
 * Tiny in-memory store for API resources.
 * - De-duplicates concurrent requests for the same key
 * - Caches successful results for the session (instant back-navigation)
 * - Failed entries are retried on the next mount or via `reload`
 */
const entries = new Map();
const listeners = new Map();

export const LOADING_ENTRY = Object.freeze({ status: 'loading', data: null, error: null });

function setEntry(key, entry) {
  entries.set(key, entry);
  listeners.get(key)?.forEach((notify) => notify());
}

export const getEntry = (key) => entries.get(key) ?? LOADING_ENTRY;

export function subscribe(key, notify) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(notify);
  return () => listeners.get(key).delete(notify);
}

/** Start loading `key` unless it is already loading or loaded. */
export function load(key, fetcher, param) {
  const current = entries.get(key);
  if (current && current.status !== 'error') return;

  setEntry(key, LOADING_ENTRY);
  fetcher(param).then(
    (data) => setEntry(key, { status: 'success', data, error: null }),
    (error) => setEntry(key, { status: 'error', data: null, error }),
  );
}

export function reload(key, fetcher, param) {
  entries.delete(key);
  load(key, fetcher, param);
}

/** True while any resource is still loading (used to delay hash scrolling). */
export const hasPendingResources = () =>
  [...entries.values()].some((entry) => entry.status === 'loading');

/**
 * Drop cached public data after admin edits, so the public pages refetch.
 * A prefix ending in ':' matches every key that starts with it (e.g. 'project:').
 */
export function invalidateResources(prefixes) {
  for (const key of [...entries.keys()]) {
    const match = prefixes.some((p) => (p.endsWith(':') ? key.startsWith(p) : key === p));
    if (match) entries.delete(key);
  }
}

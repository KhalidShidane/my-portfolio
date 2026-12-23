import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { getEntry, LOADING_ENTRY, load, reload, subscribe } from '@/services/resourceStore';

/**
 * Load an API resource with caching.
 * @param {string} key       unique cache key, e.g. 'projects' or 'project:my-slug'
 * @param {Function} fetcher stable function (param) => Promise<data>
 * @param {*} [param]        optional argument passed to the fetcher
 * @returns {{ status: 'loading'|'success'|'error', data: any, error: Error|null, retry: () => void }}
 */
export function useApiResource(key, fetcher, param) {
  const state = useSyncExternalStore(
    useCallback((notify) => subscribe(key, notify), [key]),
    () => getEntry(key),
    () => LOADING_ENTRY,
  );

  useEffect(() => {
    load(key, fetcher, param);
  }, [key, fetcher, param]);

  const retry = useCallback(() => reload(key, fetcher, param), [key, fetcher, param]);

  return { ...state, retry };
}

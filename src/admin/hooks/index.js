import { use, useCallback, useEffect, useState } from 'react';
import { AuthContext, ConfirmContext, InboxContext, ToastContext } from '../context/contexts';

export const useAuth = () => use(AuthContext);
export const useToast = () => use(ToastContext);
export const useConfirm = () => use(ConfirmContext);
export const useInbox = () => use(InboxContext);

/**
 * Fetch admin data. `key` identifies the request (change it to refetch).
 * While a new key loads, the previous data stays available (no flashing lists).
 * @returns {{ status: 'loading'|'success'|'error', data, error, reload, setData }}
 */
export function useAdminData(key, fetcher) {
  const [nonce, setNonce] = useState(0);
  const requestKey = `${key}#${nonce}`;
  const [state, setState] = useState({ key: null, status: 'loading', data: null, error: null });

  useEffect(() => {
    let active = true;
    fetcher().then(
      (data) => active && setState({ key: requestKey, status: 'success', data, error: null }),
      (error) => active && setState((s) => ({ ...s, key: requestKey, status: 'error', error })),
    );
    return () => {
      active = false;
    };
    // `fetcher` is intentionally excluded: callers pass inline closures; `key` captures inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const setData = useCallback(
    (updater) =>
      setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })),
    [],
  );

  return {
    status: state.key === requestKey ? state.status : 'loading',
    data: state.data,
    error: state.key === requestKey ? state.error : null,
    reload,
    setData,
  };
}

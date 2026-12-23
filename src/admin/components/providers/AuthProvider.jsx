import { useCallback, useEffect, useMemo, useState } from 'react';
import { adminApi, UNAUTHORIZED_EVENT } from '@/services/adminApi';
import { AuthContext } from '../../context/contexts';

/**
 * Session state for the dashboard. The real check happens on the server
 * (every admin request is verified there); this only mirrors it for the UI.
 */
export default function AuthProvider({ children }) {
  const [state, setState] = useState({ status: 'checking', admin: null, reason: null });

  useEffect(() => {
    let active = true;
    adminApi.auth.me().then(
      ({ admin }) => active && setState({ status: 'authenticated', admin, reason: null }),
      () => active && setState({ status: 'anonymous', admin: null, reason: null }),
    );
    const onUnauthorized = () =>
      setState((s) =>
        s.status === 'authenticated' ? { status: 'anonymous', admin: null, reason: 'expired' } : s,
      );
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    return () => {
      active = false;
      window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const { admin } = await adminApi.auth.login(credentials);
    setState({ status: 'authenticated', admin, reason: null });
    return admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminApi.auth.logout();
    } finally {
      setState({ status: 'anonymous', admin: null, reason: 'signed-out' });
    }
  }, []);

  const value = useMemo(() => ({ ...state, login, logout }), [state, login, logout]);
  return <AuthContext value={value}>{children}</AuthContext>;
}

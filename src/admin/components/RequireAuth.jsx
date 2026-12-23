import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks';
import FullScreenLoader from './FullScreenLoader';

/**
 * UI-level guard for admin pages. (Security is enforced by the API — this only
 * avoids rendering screens that would immediately fail.)
 */
export default function RequireAuth({ children }) {
  const { status, reason } = useAuth();
  const location = useLocation();

  if (status === 'checking') return <FullScreenLoader label="Checking your session…" />;
  if (status !== 'authenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname, reason }} />;
  }
  return children;
}

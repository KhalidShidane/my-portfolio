import { Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Compass } from 'lucide-react';
import { Button, Card } from '@/components/common';
import AdminLayout from './components/layout/AdminLayout';
import AuthProvider from './components/providers/AuthProvider';
import ConfirmProvider from './components/providers/ConfirmProvider';
import ToastProvider from './components/providers/ToastProvider';
import RequireAuth from './components/RequireAuth';
import { RESOURCES } from './config/resources';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import MessagesPage from './pages/MessagesPage';
import ResourcePage from './pages/ResourcePage';

function AdminNotFound() {
  return (
    <Card className="mx-auto max-w-md text-center">
      <Compass aria-hidden="true" className="mx-auto size-8 text-subtle" />
      <h1 className="mt-4 text-xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-muted">This admin page does not exist.</p>
      <Button to="/admin" className="mt-6">
        Back to dashboard
      </Button>
    </Card>
  );
}

/** Admin dashboard — loaded lazily, so it never adds weight to the public site. */
export default function AdminApp() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <ConfirmProvider>
          <AuthProvider>
            <Routes>
              <Route path="login" element={<LoginPage />} />
              <Route
                element={
                  <RequireAuth>
                    <AdminLayout />
                  </RequireAuth>
                }
              >
                <Route index element={<DashboardPage />} />
                {Object.entries(RESOURCES).map(([path, config]) => (
                  <Route
                    key={path}
                    path={path}
                    element={<ResourcePage key={path} config={config} />}
                  />
                ))}
                <Route path="messages" element={<MessagesPage />} />
                <Route path="*" element={<AdminNotFound />} />
              </Route>
            </Routes>
          </AuthProvider>
        </ConfirmProvider>
      </ToastProvider>
    </MotionConfig>
  );
}

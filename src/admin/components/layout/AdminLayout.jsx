import { useCallback, useEffect, useMemo, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/common';
import { adminApi } from '@/services/adminApi';
import { InboxContext } from '../../context/contexts';
import AccountMenu from './AccountMenu';
import Sidebar from './Sidebar';

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  // Close the drawer and reset scroll on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMobileOpen(false);
  }
  // Block body on purpose: in newer Chromium window.scrollTo() returns a Promise,
  // and an effect must not return anything except a cleanup function.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname]);

  const refreshUnread = useCallback(() => {
    adminApi.messages
      .list({ status: 'new', limit: 1 })
      .then(({ meta }) => setUnread(meta.counts.new))
      .catch(() => {});
  }, []);
  useEffect(() => {
    refreshUnread();
  }, [refreshUnread]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const inbox = useMemo(() => ({ unread, refreshUnread }), [unread, refreshUnread]);

  return (
    <InboxContext value={inbox}>
      <title>Admin | Portfolio</title>
      <meta name="robots" content="noindex, nofollow" />

      <div className="min-h-dvh bg-canvas">
        {/* Desktop sidebar */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-deep lg:block">
          <Sidebar />
        </aside>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <>
              <motion.div
                key="scrim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileOpen(false)}
                className="fixed inset-0 z-40 bg-void/70 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                key="drawer"
                id="admin-mobile-nav"
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', stiffness: 380, damping: 38 }}
                className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-line bg-deep lg:hidden"
              >
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                  className="absolute top-3.5 right-3 grid size-9 place-items-center rounded-lg text-muted hover:text-heading"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
                <Sidebar onNavigate={() => setMobileOpen(false)} />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-canvas/85 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileOpen}
              aria-controls="admin-mobile-nav"
              className="grid size-10 place-items-center rounded-lg border border-line-strong text-body lg:hidden"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
            <p className="hidden text-sm text-subtle lg:block">Content management</p>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <AccountMenu />
            </div>
          </header>

          <main id="admin-main" className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </InboxContext>
  );
}

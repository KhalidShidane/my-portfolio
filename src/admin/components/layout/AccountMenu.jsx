import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, LogOut } from 'lucide-react';
import { useAuth, useToast } from '../../hooks';

/** Profile button + dropdown with account info and sign-out. */
export default function AccountMenu() {
  const { admin, logout } = useAuth();
  const notify = useToast();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuId = useId();
  const initial = (admin?.name || admin?.email || '?').charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const signOut = async () => {
    setOpen(false);
    await logout();
    notify('You have been signed out.', { tone: 'info' });
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full border border-line-strong bg-surface/70 py-1 pr-3 pl-1 text-sm text-body transition-colors hover:border-line-accent"
      >
        <span
          aria-hidden="true"
          className="grid size-8 place-items-center rounded-full bg-linear-to-br from-accent to-cyan font-semibold text-white"
        >
          {initial}
        </span>
        <span className="hidden max-w-40 truncate sm:inline">{admin?.name || admin?.email}</span>
        <ChevronDown aria-hidden="true" className="size-4 text-muted" />
        <span className="sr-only">Account menu</span>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-xl border border-line-strong bg-surface-raised shadow-card"
        >
          <div className="border-b border-line px-4 py-3">
            <p className="text-xs text-subtle">Signed in as</p>
            <p className="truncate text-sm font-medium text-heading">{admin?.email}</p>
          </div>
          <a
            role="menuitem"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-2.5 text-sm text-body hover:bg-surface-overlay"
          >
            <ExternalLink aria-hidden="true" className="size-4" />
            View public site
          </a>
          <button
            role="menuitem"
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm text-red-300 hover:bg-surface-overlay"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

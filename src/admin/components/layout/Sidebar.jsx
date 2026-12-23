import { NavLink } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/utils';
import { ADMIN_NAV } from '../../config/navigation';
import { useInbox } from '../../hooks';

export default function Sidebar({ onNavigate }) {
  const { unread } = useInbox();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2.5 border-b border-line px-5">
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-xl border border-line-accent bg-surface font-mono text-sm text-cyan"
        >
          {'</>'}
        </span>
        <div className="leading-tight">
          <p className="font-display text-sm font-semibold text-heading">Portfolio</p>
          <p className="text-xs text-subtle">Admin dashboard</p>
        </div>
      </div>

      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-5">
        <ul className="space-y-1">
          {ADMIN_NAV.map(({ to, label, icon: NavIcon, end, badge }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors',
                    isActive
                      ? 'bg-accent/12 text-heading ring-1 ring-line-accent'
                      : 'text-muted hover:bg-surface-raised hover:text-heading',
                  )
                }
              >
                <NavIcon aria-hidden="true" className="size-4.5 shrink-0" />
                <span className="flex-1">{label}</span>
                {badge === 'unread' && unread > 0 && (
                  <span className="rounded-full bg-accent-solid px-2 py-0.5 text-xs font-medium text-white">
                    {unread}
                    <span className="sr-only"> unread</span>
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-line p-3">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted transition-colors hover:bg-surface-raised hover:text-heading"
        >
          <ExternalLink aria-hidden="true" className="size-4.5" />
          View public site
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  );
}

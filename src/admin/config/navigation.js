import {
  Briefcase,
  FolderKanban,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';

/** Sidebar entries. `badge: 'unread'` shows the unread-message count. */
export const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/projects', label: 'Projects', icon: FolderKanban },
  { to: '/admin/skills', label: 'Skills', icon: Sparkles },
  { to: '/admin/experience', label: 'Experience', icon: Briefcase },
  { to: '/admin/education', label: 'Education', icon: GraduationCap },
  { to: '/admin/messages', label: 'Messages', icon: Inbox, badge: 'unread' },
];

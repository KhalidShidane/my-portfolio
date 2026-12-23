import { createContext } from 'react';

/** { status: 'checking'|'authenticated'|'anonymous', admin, reason, login, logout } */
export const AuthContext = createContext(null);

/** (message, { tone }) => void */
export const ToastContext = createContext(null);

/** (options) => Promise<boolean> */
export const ConfirmContext = createContext(null);

/** { unread, refreshUnread } — drives the sidebar inbox badge. */
export const InboxContext = createContext({ unread: 0, refreshUnread: () => {} });

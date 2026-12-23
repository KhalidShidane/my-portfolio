import { useSyncExternalStore } from 'react';

const STORAGE_KEY = 'portfolio:theme';
const THEME_COLORS = { dark: '#050a18', light: '#f5f8fd' };
const listeners = new Set();

/** Current theme, read from <html data-theme> (set before paint by index.html). */
export const getTheme = () =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

export function setTheme(theme) {
  const root = document.documentElement;
  if (theme === 'light') root.dataset.theme = 'light';
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* storage unavailable: the choice lasts for this page only */
  }
  listeners.forEach((notify) => notify());
}

const subscribe = (notify) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};

/** @returns {{ theme: 'dark' | 'light', toggleTheme: () => void }} */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme, () => 'dark');
  return { theme, toggleTheme: () => setTheme(theme === 'light' ? 'dark' : 'light') };
}

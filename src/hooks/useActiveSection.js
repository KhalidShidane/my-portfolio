import { useEffect, useState } from 'react';

/**
 * Returns the id of the section currently in view, for nav highlighting.
 * Pass `enabled=false` on routes where the sections don't exist.
 */
export function useActiveSection(ids, { enabled = true, rootMargin = '-45% 0px -50% 0px' } = {}) {
  const [active, setActive] = useState(null);
  const key = ids.join('|');

  useEffect(() => {
    if (!enabled) return undefined;
    const elements = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    if (!elements.length) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id));
      },
      { rootMargin },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key, rootMargin, enabled]);

  return enabled ? active : null;
}

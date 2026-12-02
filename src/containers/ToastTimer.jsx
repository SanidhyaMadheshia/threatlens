import { useEffect } from 'react';

/** Behaviour-only wrapper: auto-dismisses its child toast after `ms` (paused while the feed is paused). */
export function ToastTimer({ id, ms = 7000, paused, onExpire, children }) {
  useEffect(() => {
    if (paused) return undefined;
    const t = setTimeout(() => onExpire(id), ms);
    return () => clearTimeout(t);
  }, [id, ms, paused, onExpire]);
  return children;
}

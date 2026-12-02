import { createContext, useContext, useMemo, useSyncExternalStore } from 'react';
import { Watchlist } from '../../core/Watchlist.js';

const WatchlistContext = createContext(null);

/**
 * Bridges the OOJS Watchlist (an EventEmitter) into React with
 * useSyncExternalStore, so components re-render on "change" events.
 */
export function WatchlistProvider({ children, watchlist }) {
  const instance = useMemo(() => watchlist ?? new Watchlist(), [watchlist]);
  const terms = useSyncExternalStore(
    (cb) => instance.on('change', cb),
    () => instance.terms.join('\u0000'),
  );

  const value = useMemo(
    () => ({
      watchlist: instance,
      terms: terms ? terms.split('\u0000') : [],
      add: (t) => instance.add(t),
      remove: (t) => instance.remove(t),
      clear: () => instance.clear(),
      matches: (v) => instance.matches(v),
    }),
    [instance, terms],
  );

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>;
}

export function useWatchlist() {
  const ctx = useContext(WatchlistContext);
  if (!ctx) throw new Error('useWatchlist must be used inside <WatchlistProvider>');
  return ctx;
}

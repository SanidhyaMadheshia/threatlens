import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from 'react';
import { FeedService } from '../../core/FeedService.js';
import { useKev } from './KevDataProvider.jsx';

const FeedContext = createContext(null);
const MAX_TOASTS = 4;

function toastReducer(state, action) {
  switch (action.type) {
    case 'push':
      return [action.alert, ...state].slice(0, MAX_TOASTS);
    case 'dismiss':
      return state.filter((t) => t.id !== action.id);
    case 'clear':
      return [];
    default:
      return state;
  }
}

/**
 * Owns the simulated live feed: creates a FeedService once data is loaded,
 * subscribes to its events and turns alerts into toast state.
 */
export function FeedProvider({ children, intervalMs = 9000, autoStart = true }) {
  const { repo } = useKev();
  const [toasts, dispatch] = useReducer(toastReducer, []);
  const [state, setState] = useState({ running: false, cursor: 0, total: 0 });
  const [received, setReceived] = useState(0);

  const feed = useMemo(
    () => (repo ? FeedService.fromRecent(repo.all, 30, { intervalMs }) : null),
    [repo, intervalMs],
  );

  useEffect(() => {
    if (!feed) return undefined;
    const offAlert = feed.on('alert', (alert) => {
      dispatch({ type: 'push', alert });
      setReceived((n) => n + 1);
    });
    const offState = feed.on('state', setState);
    if (autoStart) feed.start();
    return () => {
      offAlert();
      offState();
      feed.dispose();
    };
  }, [feed, autoStart]);

  const dismiss = useCallback((id) => dispatch({ type: 'dismiss', id }), []);
  const toggle = useCallback(() => feed?.toggle(), [feed]);

  const value = useMemo(
    () => ({ toasts, dismiss, toggle, running: state.running, received, available: Boolean(feed) }),
    [toasts, dismiss, toggle, state.running, received, feed],
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed() {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error('useFeed must be used inside <FeedProvider>');
  return ctx;
}

import { useMemo } from 'react';
import { Outlet, useNavigate } from 'react-router';
import { Sidebar } from '../components/Sidebar.jsx';
import { Toast, ToastStack } from '../components/Toast.jsx';
import { useTheme } from '../hooks/useTheme.js';
import { useFeed } from './providers/FeedProvider.jsx';
import { useKev } from './providers/KevDataProvider.jsx';
import { useWatchlist } from './providers/WatchlistProvider.jsx';
import { ToastTimer } from './ToastTimer.jsx';

/** Layout container: wires global state (theme, feed, watchlist) into presentational chrome. */
export function AppShell() {
  const { repo } = useKev();
  const { terms, matches } = useWatchlist();
  const feed = useFeed();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const watchCount = useMemo(
    () => (repo && terms.length ? repo.all.filter(matches).length : 0),
    [repo, terms, matches],
  );

  const openCve = (id) =>
    navigate(`/explorer?search=${encodeURIComponent(id)}&cve=${encodeURIComponent(id)}`);

  return (
    <div className="o-app-shell">
      <a className="c-skip-link" href="#main">
        Skip to content
      </a>
      <header className="o-app-shell__sidebar">
        <Sidebar
          watchCount={watchCount}
          theme={theme}
          onToggleTheme={toggle}
          feedRunning={feed.running}
          feedAvailable={feed.available}
          onToggleFeed={feed.toggle}
          catalogVersion={repo?.meta.catalogVersion}
        />
      </header>
      <main id="main" className="o-app-shell__main" tabIndex={-1}>
        <div className="o-container">
          <Outlet />
        </div>
      </main>
      <ToastStack>
        {feed.toasts.map((alert) => (
          <ToastTimer key={alert.id} id={alert.id} onExpire={feed.dismiss} paused={!feed.running}>
            <Toast
              alert={alert}
              watched={matches(alert.vuln)}
              onOpen={openCve}
              onDismiss={feed.dismiss}
            />
          </ToastTimer>
        ))}
      </ToastStack>
    </div>
  );
}

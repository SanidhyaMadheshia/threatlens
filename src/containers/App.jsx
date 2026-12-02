import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';
import { PageSkeleton } from '../components/PageSkeleton.jsx';
import { StateMessage } from '../components/StateMessage.jsx';
import { AppShell } from './AppShell.jsx';
import { OverviewContainer } from './OverviewContainer.jsx';
import { FeedProvider } from './providers/FeedProvider.jsx';
import { KevDataProvider } from './providers/KevDataProvider.jsx';
import { WatchlistProvider } from './providers/WatchlistProvider.jsx';
import { WatchlistContainer } from './WatchlistContainer.jsx';

// Route-level code split: the Explorer (table, filters, CSV export) ships as its own chunk.
const ExplorerContainer = lazy(
  () => import(/* webpackChunkName: "explorer" */ './ExplorerContainer.jsx'),
);

export function App() {
  return (
    <BrowserRouter>
      <KevDataProvider>
        <WatchlistProvider>
          <FeedProvider>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<OverviewContainer />} />
                <Route
                  path="explorer"
                  element={
                    <Suspense fallback={<PageSkeleton label="Loading explorer…" />}>
                      <ExplorerContainer />
                    </Suspense>
                  }
                />
                <Route path="watchlist" element={<WatchlistContainer />} />
                <Route path="*" element={<StateMessage title="Page not found" />} />
              </Route>
            </Routes>
          </FeedProvider>
        </WatchlistProvider>
      </KevDataProvider>
    </BrowserRouter>
  );
}

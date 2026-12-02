import { NavLink } from 'react-router';
import { Badge } from './Badge.jsx';
import { Button } from './Button.jsx';

const NAV = [
  { to: '/', label: 'Overview', icon: '◧', end: true },
  { to: '/explorer', label: 'Explorer', icon: '☰' },
  { to: '/watchlist', label: 'Watchlist', icon: '★' },
];

/** App navigation + global controls. Pure: all state arrives via props. */
export function Sidebar({
  watchCount,
  theme,
  onToggleTheme,
  feedRunning,
  feedAvailable,
  onToggleFeed,
  catalogVersion,
}) {
  return (
    <div className="c-sidebar">
      <a className="c-sidebar__brand" href="/" aria-label="ThreatLens home">
        <span className="c-sidebar__logo" aria-hidden="true">
          ◎
        </span>
        <span>
          Threat<span className="c-sidebar__brand-accent">Lens</span>
        </span>
      </a>
      <nav className="c-nav" aria-label="Main">
        <ul className="c-nav__list" role="list">
          {NAV.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) => `c-nav__link${isActive ? ' is-active' : ''}`}
              >
                <span className="c-nav__icon" aria-hidden="true">
                  {item.icon}
                </span>
                {item.label}
                {item.to === '/watchlist' && watchCount > 0 && (
                  <span className="c-nav__badge">
                    <Badge tone="info" title={`${watchCount} CVEs match your watchlist`}>
                      {watchCount}
                      <span className="u-visually-hidden"> matching CVEs</span>
                    </Badge>
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="c-sidebar__controls">
        <Button
          onClick={onToggleFeed}
          disabled={!feedAvailable}
          aria-pressed={feedRunning}
          className="c-sidebar__control"
        >
          <span className={`c-live-dot${feedRunning ? ' is-live' : ''}`} aria-hidden="true" />
          {feedRunning ? 'Pause live feed' : 'Resume live feed'}
        </Button>
        <Button
          onClick={onToggleTheme}
          className="c-sidebar__control"
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? '☀ Light theme' : '☾ Dark theme'}
        </Button>
        {catalogVersion && <p className="c-sidebar__meta">CISA KEV catalog v{catalogVersion}</p>}
      </div>
    </div>
  );
}

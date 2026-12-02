# ThreatLens: Threat Intelligence & Vulnerability Dashboard

ThreatLens is an interactive dashboard for the **CISA Known Exploited Vulnerabilities (KEV)** catalog. KEV lists the CVEs that attackers are confirmed to be exploiting right now, so it is the list security teams patch first.

I built it to show the frontend fundamentals a threat-intelligence product depends on:

- object-oriented JavaScript
- React with a clear split between container and presentational components
- a deliberate CSS architecture
- a build pipeline I configured myself (Webpack 5 + Babel 7 + Sass, no Vite, CRA or Next.js)

All of it runs on real data: 1,810 records in KEV catalog v2026.11.30.

### Why a threat-intel dashboard?

Attack-surface monitoring and threat-intel platforms all have to answer the same questions:

- _What is being exploited?_
- _Does it affect us?_
- _What's overdue?_

That calls for dense, filterable, real-time UIs over large and untrusted datasets. ThreatLens is a small, honest version of that: KPIs, trends, a fast explorer over 1,800+ CVEs, a watchlist that maps the catalog onto "our" attack surface, and a simulated live alert stream.

## Screenshots

> _Placeholder. Add `docs/overview.png`, `docs/explorer-drawer.png`, `docs/mobile.png`._

| Overview       | Explorer + detail drawer | Mobile         |
| -------------- | ------------------------ | -------------- |
| _(screenshot)_ | _(screenshot)_           | _(screenshot)_ |

## Features

- **Overview**
  - KPI cards: total KEVs, added in the last 30 days, ransomware-linked, past the remediation due date, due in the next 14 days.
  - KEVs-per-month trend line with a 12-month / 3-year / all-time range switch.
  - Top-vendors and top-CWE bar charts. Click a bar (or focus it and press Enter) to open the Explorer filtered to that vendor or CWE.
  - All charts are **hand-built SVG in React**, with no chart library. They resize with a `ResizeObserver`, have hover and keyboard tooltips, and include a "View as table" fallback.
- **Explorer** (lazy-loaded route)
  - Full-text search, debounced at 250 ms.
  - Filters for vendor, CWE, ransomware use and date range.
  - Sortable columns with `aria-sort`.
  - **Virtualized rendering**: only about 30 of the 1,810 rows are in the DOM at any time.
  - **All filters, the sort order and the open CVE are kept in the query string**, so any view is a shareable link and Back closes the drawer.
  - **Detail drawer**: modal dialog with a focus trap. Esc closes it and focus returns to the row that opened it. It has a copy-CVE-ID button, an NVD link (`rel="noopener noreferrer"`), the reference links and "Watch this vendor".
  - **CSV export** of the current filtered result (RFC 4180, with protection against spreadsheet formula injection).
- **Watchlist**
  - Add vendors or products, with suggestions from the top vendors. The list is saved to `localStorage`.
  - Matching CVEs are highlighted (★) in the Explorer and flagged in live alerts.
  - The nav shows a badge with the number of matches.
- **Live feed simulation**
  - `FeedService extends EventEmitter` replays the 30 most recent KEVs as alerts on an interval.
  - Alerts appear as toasts in an `aria-live` region. They auto-dismiss, pause when the feed is paused, and open the CVE when clicked.
  - Pause/resume from the sidebar.
- **Other UI details**
  - Dark/light theme using CSS custom properties, saved to `localStorage` and defaulting to `prefers-color-scheme`.
  - Responsive layout down to mobile (the sidebar becomes a top bar).
  - Loading skeletons, error state with retry, and empty states.
  - Skip link, semantic landmarks, visible focus rings, `prefers-reduced-motion` support.

## Architecture

```
                         public/data/kev.json  (same-origin snapshot of the CISA feed)
                                   │ fetch
┌──────────────────────────────────▼─────────────────────────────────────────────┐
│ src/core/  plain OOJS - no React                                               │
│   KevRepository ──uses──► Vulnerability (value object)                         │
│     load() · indexes (vendor / CWE / id) · query(filters) · sort · kpis()      │
│     monthlyCounts() · topVendors() · topCwes()                                 │
│   EventEmitter ◄──extends── FeedService (interval replay → "alert"/"state")    │
│                ◄──extends── Watchlist   (localStorage, "change")               │
│   CsvExporter (static escape, toCsv, download) · debounce()                    │
└──────────────────────────────────┬─────────────────────────────────────────────┘
                                   │ consumed by
┌──────────────────────────────────▼─────────────────────────────────────────────┐
│ src/hooks/  useKevData (useReducer) · useQueryParams · useDebounce · useTheme  │
│             useWindowedList · useFocusTrap · useElementWidth                   │
├────────────────────────────────────────────────────────────────────────────────┤
│ src/containers/  STATEFUL                                                      │
│   providers/  KevDataProvider · WatchlistProvider (useSyncExternalStore)       │
│               FeedProvider (subscribes to FeedService, toast reducer)          │
│   App (router, React.lazy) → AppShell → Overview | Explorer* | Watchlist       │
│   DataGate (loading/error) · VulnDrawerContainer (?cve=) · ToastTimer          │
└──────────────────────────────────┬─────────────────────────────────────────────┘
                                   │ props only
┌──────────────────────────────────▼─────────────────────────────────────────────┐
│ src/components/  PRESENTATIONAL                                                │
│   KpiCard · LineChart · BarChart · ChartCard · DataTable · FilterBar · Drawer  │
│   VulnDetail · Toast · Sidebar · Badge · Button · Skeleton · StateMessage …    │
└────────────────────────────────────────────────────────────────────────────────┘
                     * Explorer is code-split into its own chunk
```

### Folder structure

```
threatlens/
├── scripts/fetch-data.mjs        # npm run fetch-data → public/data/kev.json
├── public/data/kev.json          # committed snapshot (app works offline)
├── src/
│   ├── core/                     # OOJS domain layer + __tests__/
│   ├── hooks/                    # custom hooks used by containers
│   ├── containers/               # stateful components + providers/ + __tests__/
│   ├── components/               # presentational components + __tests__/
│   ├── styles/                   # ITCSS layers (see below)
│   ├── index.html · index.jsx
├── webpack.common.js · webpack.dev.js · webpack.prod.js
├── babel.config.js · jest.config.js · jest.setup.js · eslint.config.js
└── .github/workflows/ci.yml
```

### OOJS core (`src/core/`)

ES2022 classes with **private fields (`#`)**, **getters**, **static methods / static fields**, and inheritance (`FeedService`/`Watchlist` extend `EventEmitter`). The layer is framework-agnostic: an ESLint `no-restricted-imports` rule fails the build if anything in `core/` imports React. That makes it pure and easy to unit-test.

- `KevRepository` builds `Map` indexes once (vendor → records, CWE → records, id → record). `query()` uses the vendor/CWE index to narrow candidates first, then applies the remaining filters. Sorting is stable, uses `Intl.Collator` with numeric ordering, and allowlists the sort keys. Inputs are never mutated.
- `Vulnerability` is a frozen value object. It normalizes raw feed fields and precomputes the search text and timestamps, so filtering stays cheap.
- `FeedService` takes injectable timers, so tests are deterministic.
- `Watchlist` takes an injectable `Storage`, and tolerates corrupt or disabled storage.

### Container vs presentational components

|              | Containers (`src/containers/`)                             | Presentational (`src/components/`)                  |
| ------------ | ---------------------------------------------------------- | --------------------------------------------------- |
| Knows about  | data source, URL, `localStorage`, `FeedService`            | nothing but its props                               |
| State        | domain/app state (`useReducer`, context, URL params)       | at most ephemeral UI state (e.g. hovered bar index) |
| Side effects | fetching, subscriptions, navigation, CSV download          | none                                                |
| Examples     | `ExplorerContainer`, `FeedProvider`, `VulnDrawerContainer` | `DataTable`, `FilterBar`, `LineChart`, `Drawer`     |
| Tested via   | RTL with `MemoryRouter`, asserting URL sync                | RTL with plain props and `jest.fn()` callbacks      |

For example, `FilterBar` is fully controlled: it renders `values` and calls `onChange(patch)`. `ExplorerContainer` decides that the search patch goes to local state, is debounced, and is then written to the URL, while the other patches go to the URL immediately. Because `FilterBar` doesn't know any of that, it could be reused with Redux, a server API, or anything else.

**Performance:**

- `React.memo` on the heavy leaves (`DataTable`, `FilterBar`, charts, `KpiCard`).
- `useMemo` for derived data (query results, aggregates).
- `useCallback` for handlers passed to memoized children.
- `React.lazy` + `Suspense` splits the Explorer route into its own chunk.
- Windowed rendering in `useWindowedList`.

### CSS architecture

There are two complementary approaches.

**1. Global Sass in ITCSS layers plus BEM naming** (`src/styles/`). Each layer is more specific than the one before:

| Layer      | Folder        | Emits CSS? | Contents                                                                                                   |
| ---------- | ------------- | ---------- | ---------------------------------------------------------------------------------------------------------- |
| Settings   | `settings/`   | no         | design tokens as Sass maps (spacing, radii, type scale, z-index, **per-theme palettes**), breakpoints      |
| Tools      | `tools/`      | no         | functions (`space()`, `fs()`, `z()`), mixins (`mq()`, `focus-ring`, `card`, `truncate`, `visually-hidden`) |
| Generic    | `generic/`    | yes        | reset; **Sass theme maps → CSS custom properties** on `:root` / `:root[data-theme='light']`                |
| Elements   | `elements/`   | yes        | bare `html`, `body`, headings, links, `:focus-visible`                                                     |
| Objects    | `objects/`    | yes        | cosmetic-free layout: `.o-container`, `.o-stack`, `.o-grid`, `.o-cluster`, `.o-app-shell`                  |
| Components | `components/` | yes        | BEM blocks: `.c-table__row--watched`, `.c-drawer__panel`, `.c-chart__bar` …                                |
| Utilities  | `utilities/`  | yes        | `.u-visually-hidden`, `.u-text-muted` (allowed `!important`)                                               |

The prefixes (`o-`, `c-`, `u-`) and `is-*` state classes show where a class lives in the stack. Theming works by swapping custom-property values at runtime (`data-theme` on `<html>`), so the components never reference raw colors. Chart colors are categorical slot 1 in both modes, and status colors (critical, warning, good) always come with a text label, never color alone.

**2. CSS Modules (`*.module.scss`)** for `KpiCard` and `Toast`. Webpack applies `css-loader` with `modules` only to files matching `\.module\.s[ac]ss$`.

**When to use which:**

- Use the **BEM/ITCSS layer** for app-wide building blocks that share tokens, layout primitives and state classes, and that need to be themeable and composable (`c-button` inside `c-drawer__footer`).
- Use **CSS Modules** for self-contained widgets that must not leak or be overridden by the cascade, and that may be dropped onto any page. Toasts render in a fixed layer above every page, and the KPI card is a reusable tile. Both still consume the same custom-property tokens and Sass mixins (`@use 'tools'`).

**Deliberately not used: Bootstrap, Tailwind, jQuery.**

- **Bootstrap/Tailwind:** the goal is to show I can design a CSS architecture: tokens, layering, naming, theming. A framework would hide that, and Bootstrap would add about 25 KB of unused CSS.
- **jQuery:** React owns the DOM. jQuery-style imperative manipulation would fight the virtual DOM, and modern DOM APIs already cover what it offered.

### Webpack + Babel + Sass (configured by hand)

**`webpack.common.js`** (shared):

- `babel-loader` with a cache.
- Two Sass rules:
  - `*.module.scss` → `css-loader` with `modules` (camelCase exports, hashed class names in prod).
  - Everything else → plain `css-loader`.
  - Both go through `sass-loader` (dart-sass) with `loadPaths: src/styles`, so `@use 'tools'` works anywhere.
- Asset modules: `asset` with an 8 KB inline threshold for images, `asset/resource` for SVG and fonts.
- `HtmlWebpackPlugin`, which injects a **strict CSP meta tag in production only**: `script-src 'self'`, `style-src 'self'`, `connect-src 'self'`, `object-src 'none'`.
- `CopyWebpackPlugin`, which ships `public/data/kev.json`.

**`webpack.dev.js`:**

- `eval-cheap-module-source-map`.
- `style-loader` (CSS hot reloading).
- Dev server with HMR and `historyApiFallback` (client-side routes). It binds to **`127.0.0.1` only**.

**`webpack.prod.js`:**

- `MiniCssExtractPlugin` + `CssMinimizerPlugin` (with Terser kept via `'...'`).
- `[contenthash:8]` filenames for long-term caching.
- `splitChunks`: a `vendor-react` group (react, react-dom, scheduler, react-router), a `vendors` group, and the lazy `explorer` chunk.
- `runtimeChunk: 'single'` and deterministic module ids.
- Separate `source-map` files.
- Performance budgets.
- `webpack-bundle-analyzer` behind `ANALYZE=true` (`npm run analyze` → `dist/report.html`).

**`babel.config.js`:**

- `@babel/preset-env`, targeting the `browserslist` in `package.json`. There are separate `production`, `development` and `test` queries; tests target `current node`. `modules: false` is set so Webpack can tree-shake.
- `@babel/preset-react` with the **automatic JSX runtime**, so no `import React` is needed.
- Each webpack config sets `NODE_ENV` before Babel runs, so production bundles use `jsx`, not `jsxDEV`.

## Running it

```bash
npm install
npm run fetch-data   # optional: refresh public/data/kev.json from CISA
npm start            # dev server → http://127.0.0.1:3000 (loopback only)
npm test             # Jest + React Testing Library
npm run lint         # ESLint (react, react-hooks) + Prettier --check
npm run build        # production bundle → dist/
npm run analyze      # production build + dist/report.html treemap
```

Node 20+ (developed on Node 22).

## Test & build results (measured)

- **76 tests passing across 14 suites:**
  - core: repository indexing, filtering, sorting, KPIs and monthly aggregates; `EventEmitter`; `debounce` with fake timers; CSV escaping and formula injection; `Watchlist`; `FeedService` with fake timers.
  - components: `FilterBar`, `DataTable` sorting, keyboard and virtualization, `Drawer` Esc and focus trap and focus restore, `VulnDetail` XSS-as-text check, charts.
  - containers and hooks: Explorer URL hydration, debounced search, drawer via `?cve=`, empty state; `useKevData` load, error and retry.
- **Core coverage:** about 93% statements.
- **Lint:** 0 ESLint errors or warnings; Prettier clean.

**Production bundle** (`npm run build`, gzip -9):

| Asset                                                     | Minified | Gzipped |
| --------------------------------------------------------- | -------- | ------- |
| `main.[hash].js` (app code)                               | 40.4 KB  | 13.6 KB |
| `vendor-react.[hash].js` (react, react-dom, react-router) | 257 KB   | 81.6 KB |
| `explorer.[hash].chunk.js` (lazy route)                   | 5.2 KB   | 1.9 KB  |
| `runtime.[hash].js`                                       | 2.9 KB   | 1.5 KB  |
| `main.[hash].css`                                         | 17.7 KB  | 4.3 KB  |

## Security notes

- KEV feed text is **untrusted**. It is rendered only as React text nodes; `dangerouslySetInnerHTML` is banned by ESLint (`react/no-danger: error`), and a test checks that HTML in a description renders as literal text.
- Reference links from `notes` are restricted to `https://` URLs and open with `rel="noopener noreferrer"`.
- CSV export prefixes cells that start with `= + - @ \t \r`, so spreadsheets don't execute them as formulas.
- The production CSP allows only same-origin scripts, styles and fetches.
- Data is served from the same origin, so there are no CORS issues and no third-party requests at runtime.
- The dev server binds to `127.0.0.1`.

## Data source & attribution

Vulnerability data comes from the **[CISA Known Exploited Vulnerabilities Catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)** ([JSON feed](https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json)), published by the U.S. Cybersecurity and Infrastructure Security Agency.

The committed snapshot is catalog version **2026.11.30**, with 1,810 entries. CVE detail links point to the [NIST National Vulnerability Database](https://nvd.nist.gov/). ThreatLens is not affiliated with or endorsed by CISA or NIST.

"Past remediation due date" counts entries whose `dueDate` has passed. KEV due dates are deadlines for U.S. federal agencies, which is why most historical entries are counted.

## What I'd do next

- Enrich entries with CVSS and EPSS scores (NVD / FIRST APIs, through a small backend proxy with caching) and add risk-based sorting.
- Replace the simulated feed with a real push channel (SSE/WebSocket) that diffs catalog versions.
- Add Playwright end-to-end tests plus axe accessibility checks in CI, and visual regression tests for both themes.
- Migrate to TypeScript, starting with `core/`, where the domain types already exist as JSDoc.
- Move filtering to a Web Worker once the dataset grows past ~50k rows (e.g. NVD-wide).
- Add a service worker for offline use and stale-while-revalidate on `kev.json`.
- Let users group their watchlist into "assets" and export a per-asset remediation report.

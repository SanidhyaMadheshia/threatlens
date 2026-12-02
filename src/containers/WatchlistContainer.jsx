import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { CsvExporter } from '../core/CsvExporter.js';
import { KevRepository } from '../core/KevRepository.js';
import { Button } from '../components/Button.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StateMessage } from '../components/StateMessage.jsx';
import { TermList } from '../components/TermList.jsx';
import { DataGate } from './DataGate.jsx';
import { useWatchlist } from './providers/WatchlistProvider.jsx';
import { VulnDrawerContainer } from './VulnDrawerContainer.jsx';

const exporter = new CsvExporter();

export function WatchlistContainer() {
  return <DataGate>{(repo) => <WatchlistPage repo={repo} />}</DataGate>;
}

function WatchlistPage({ repo }) {
  const { terms, add, remove, clear, matches } = useWatchlist();
  const [, setSearchParams] = useSearchParams();
  const [draft, setDraft] = useState('');
  const [sort, setSort] = useState({ key: 'dateAdded', dir: 'desc' });

  const rows = useMemo(
    () => (terms.length ? KevRepository.sort(repo.all.filter(matches), sort.key, sort.dir) : []),
    [repo, terms, matches, sort],
  );
  const suggestions = useMemo(() => repo.topVendors(30).map((v) => v.label), [repo]);

  const onSubmit = (e) => {
    e.preventDefault();
    if (add(draft)) setDraft('');
  };

  const onSort = useCallback(
    (key) =>
      setSort((s) =>
        s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' },
      ),
    [],
  );

  const openRow = useCallback(
    (row) =>
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('cve', row.cveID);
        return next;
      }),
    [setSearchParams],
  );

  return (
    <div className="o-stack">
      <PageHeader
        title="Watchlist"
        subtitle="Track the vendors and products in your attack surface. Saved in this browser (localStorage)."
        actions={
          rows.length > 0 && (
            <Button
              variant="primary"
              onClick={() => exporter.download(rows, 'threatlens-watchlist.csv')}
            >
              ⤓ Export CSV ({rows.length})
            </Button>
          )
        }
      />

      <section className="c-watch-form" aria-labelledby="watch-form-title">
        <h2 id="watch-form-title" className="u-visually-hidden">
          Add a watch term
        </h2>
        <form className="o-cluster" onSubmit={onSubmit}>
          <label htmlFor="watch-term" className="u-visually-hidden">
            Vendor or product
          </label>
          <input
            id="watch-term"
            className="c-input c-watch-form__input"
            list="watch-suggestions"
            placeholder="e.g. Fortinet, Exchange, Ivanti…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={80}
          />
          <datalist id="watch-suggestions">
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <Button variant="primary" type="submit" disabled={!draft.trim()}>
            Add to watchlist
          </Button>
          {terms.length > 0 && <Button onClick={clear}>Clear all</Button>}
        </form>
        <TermList terms={terms} onRemove={remove} />
      </section>

      {terms.length === 0 ? (
        <StateMessage title="Your watchlist is empty">
          <p>
            Add vendors or products you run. Matching CVEs are highlighted across ThreatLens and
            flagged in live alerts.
          </p>
        </StateMessage>
      ) : rows.length === 0 ? (
        <StateMessage title="No known exploited vulnerabilities match your watchlist">
          <p>Good news - nothing in the KEV catalog matches these terms right now.</p>
        </StateMessage>
      ) : (
        <>
          <p className="u-text-muted">
            <strong>{rows.length}</strong> known exploited vulnerabilities match your watchlist.
          </p>
          <DataTable
            rows={rows}
            sortKey={sort.key}
            sortDir={sort.dir}
            onSort={onSort}
            onRowClick={openRow}
            caption="Watchlist matches"
          />
        </>
      )}
      <VulnDrawerContainer repo={repo} />
    </div>
  );
}

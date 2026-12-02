import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { CsvExporter } from '../core/CsvExporter.js';
import { DEFAULT_FILTERS } from '../core/KevRepository.js';
import { Button } from '../components/Button.jsx';
import { DataTable } from '../components/DataTable.jsx';
import { FilterBar } from '../components/FilterBar.jsx';
import { PageHeader } from '../components/PageHeader.jsx';
import { StateMessage } from '../components/StateMessage.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { useQueryParams } from '../hooks/useQueryParams.js';
import { DataGate } from './DataGate.jsx';
import { useWatchlist } from './providers/WatchlistProvider.jsx';
import { VulnDrawerContainer } from './VulnDrawerContainer.jsx';

const exporter = new CsvExporter();

/** Default export so it can be loaded with React.lazy (route-level code split). */
export default function ExplorerContainer() {
  return <DataGate>{(repo) => <Explorer repo={repo} />}</DataGate>;
}

export function Explorer({ repo }) {
  const [filters, setFilters] = useQueryParams(DEFAULT_FILTERS);
  const [, setSearchParams] = useSearchParams();
  const { matches } = useWatchlist();

  // Search box is local state; only the debounced value hits the URL / query.
  const [searchInput, setSearchInput] = useState(filters.search);
  const debouncedSearch = useDebounce(searchInput, 250);
  const pushed = useRef(filters.search);

  useEffect(() => {
    if (debouncedSearch !== pushed.current) {
      pushed.current = debouncedSearch;
      setFilters({ search: debouncedSearch });
    }
  }, [debouncedSearch, setFilters]);

  // URL changed from outside (back button, shared link, toast click) -> sync input.
  useEffect(() => {
    if (filters.search !== pushed.current) {
      pushed.current = filters.search;
      setSearchInput(filters.search);
    }
  }, [filters.search]);

  const rows = useMemo(() => repo.query(filters), [repo, filters]);
  const vendors = useMemo(() => repo.vendors, [repo]);
  const cwes = useMemo(() => repo.cwes, [repo]);
  const formValues = useMemo(() => ({ ...filters, search: searchInput }), [filters, searchInput]);

  const onChange = useCallback(
    (patch) => {
      if ('search' in patch) setSearchInput(patch.search);
      else setFilters(patch);
    },
    [setFilters],
  );

  const onReset = useCallback(() => {
    setSearchInput('');
    pushed.current = '';
    setFilters({ ...DEFAULT_FILTERS });
  }, [setFilters]);

  const onSort = useCallback(
    (key) => {
      if (filters.sortKey === key)
        setFilters({ sortDir: filters.sortDir === 'asc' ? 'desc' : 'asc' });
      else setFilters({ sortKey: key, sortDir: key.startsWith('date') ? 'desc' : 'asc' });
    },
    [filters.sortKey, filters.sortDir, setFilters],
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

  const exportCsv = () =>
    exporter.download(rows, `threatlens-kev-${new Date().toISOString().slice(0, 10)}.csv`);

  return (
    <div className="o-stack">
      <PageHeader
        title="Vulnerability explorer"
        subtitle="Search, filter and sort the full catalog. Filters are saved in the URL - copy it to share this view."
        actions={
          <Button variant="primary" onClick={exportCsv} disabled={rows.length === 0}>
            ⤓ Export CSV ({rows.length})
          </Button>
        }
      />
      <FilterBar
        values={formValues}
        vendors={vendors}
        cwes={cwes}
        onChange={onChange}
        onReset={onReset}
        resultCount={rows.length}
        total={repo.size}
      />
      {rows.length === 0 ? (
        <StateMessage
          title="No vulnerabilities match these filters"
          action={<Button onClick={onReset}>Clear filters</Button>}
        >
          <p>Try a broader search term or widen the date range.</p>
        </StateMessage>
      ) : (
        <DataTable
          rows={rows}
          sortKey={filters.sortKey}
          sortDir={filters.sortDir}
          onSort={onSort}
          onRowClick={openRow}
          isHighlighted={matches}
        />
      )}
      <VulnDrawerContainer repo={repo} />
    </div>
  );
}

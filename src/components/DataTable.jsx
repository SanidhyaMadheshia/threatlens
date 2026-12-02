import { memo, useEffect } from 'react';
import { useWindowedList } from '../hooks/useWindowedList.js';
import { Badge } from './Badge.jsx';

export const ROW_HEIGHT = 48;

export const COLUMNS = [
  { key: 'cveID', label: 'CVE ID', sortable: true, className: 'c-table__cell--id' },
  { key: 'vendorProject', label: 'Vendor', sortable: true },
  { key: 'product', label: 'Product', sortable: true },
  {
    key: 'vulnerabilityName',
    label: 'Vulnerability',
    sortable: true,
    className: 'c-table__cell--grow',
  },
  { key: 'dateAdded', label: 'Added', sortable: true, className: 'c-table__cell--date' },
  { key: 'dueDate', label: 'Due', sortable: true, className: 'c-table__cell--date' },
  { key: 'ransomware', label: 'Ransomware', sortable: false, className: 'c-table__cell--badge' },
];

/**
 * Sortable, virtualised table. Only visible rows are mounted (windowing), so
 * the full 1,800+ row catalog renders cheaply. Rows are keyboard operable:
 * Enter/Space opens, ArrowUp/ArrowDown move between rows.
 */
export const DataTable = memo(function DataTable({
  rows,
  sortKey,
  sortDir,
  onSort,
  onRowClick,
  isHighlighted,
  selectedId,
  caption = 'Known exploited vulnerabilities',
}) {
  const win = useWindowedList({ count: rows.length, rowHeight: ROW_HEIGHT });
  const { resetScroll } = win;

  // Jump back to the top whenever the result set changes.
  useEffect(() => {
    resetScroll();
  }, [rows, resetScroll]);

  const focusRow = (index) => {
    win.scrollToIndex(index);
    requestAnimationFrame(() => {
      document.querySelector(`[data-row-index="${index}"]`)?.focus();
    });
  };

  const onRowKeyDown = (e, row, index) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onRowClick(row);
    } else if (e.key === 'ArrowDown' && index < rows.length - 1) {
      e.preventDefault();
      focusRow(index + 1);
    } else if (e.key === 'ArrowUp' && index > 0) {
      e.preventDefault();
      focusRow(index - 1);
    }
  };

  const visible = rows.slice(win.start, win.end);

  return (
    <div className="c-table" ref={win.ref} tabIndex={-1}>
      <table className="c-table__table" aria-rowcount={rows.length + 1}>
        <caption className="u-visually-hidden">
          {caption}. {rows.length} rows. Column headers are sort buttons.
        </caption>
        <thead className="c-table__head">
          <tr aria-rowindex={1}>
            {COLUMNS.map((col) => {
              const active = sortKey === col.key;
              const ariaSort = active ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none';
              return (
                <th
                  key={col.key}
                  scope="col"
                  className={`c-table__th ${col.className ?? ''}`}
                  aria-sort={col.sortable ? ariaSort : undefined}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      className={`c-table__sort${active ? ' is-active' : ''}`}
                      onClick={() => onSort(col.key)}
                    >
                      {col.label}
                      <span className="c-table__sort-icon" aria-hidden="true">
                        {active ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {win.padTop > 0 && (
            <tr aria-hidden="true" style={{ height: win.padTop }}>
              <td colSpan={COLUMNS.length} />
            </tr>
          )}
          {visible.map((row, i) => {
            const index = win.start + i;
            const watched = isHighlighted?.(row);
            const cls = [
              'c-table__row',
              watched && 'c-table__row--watched',
              selectedId === row.cveID && 'is-selected',
            ]
              .filter(Boolean)
              .join(' ');
            return (
              <tr
                key={row.cveID}
                className={cls}
                style={{ height: ROW_HEIGHT }}
                tabIndex={0}
                data-row-index={index}
                aria-rowindex={index + 2}
                aria-label={`${row.cveID}, ${row.vendorProject} ${row.product}${watched ? ', on watchlist' : ''}. Press Enter for details.`}
                onClick={() => onRowClick(row)}
                onKeyDown={(e) => onRowKeyDown(e, row, index)}
              >
                <td className="c-table__cell c-table__cell--id">
                  {watched && (
                    <span className="c-table__watch" title="On your watchlist" aria-hidden="true">
                      ★
                    </span>
                  )}
                  {row.cveID}
                </td>
                <td className="c-table__cell">{row.vendorProject}</td>
                <td className="c-table__cell">{row.product}</td>
                <td className="c-table__cell c-table__cell--grow">{row.vulnerabilityName}</td>
                <td className="c-table__cell c-table__cell--date">{row.dateAdded}</td>
                <td className="c-table__cell c-table__cell--date">{row.dueDate}</td>
                <td className="c-table__cell c-table__cell--badge">
                  {row.isRansomwareLinked ? (
                    <Badge tone="critical">Known</Badge>
                  ) : (
                    <Badge>Unknown</Badge>
                  )}
                </td>
              </tr>
            );
          })}
          {win.padBottom > 0 && (
            <tr aria-hidden="true" style={{ height: win.padBottom }}>
              <td colSpan={COLUMNS.length} />
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
});

import { memo } from 'react';
import { Button } from './Button.jsx';

/**
 * Fully controlled filter form. Owns no state: values come in, `onChange(patch)`
 * goes out. The container decides debouncing and URL syncing.
 */
export const FilterBar = memo(function FilterBar({
  values,
  vendors,
  cwes,
  onChange,
  onReset,
  resultCount,
  total,
}) {
  const field = (name) => ({
    id: `filter-${name}`,
    name,
    value: values[name],
    onChange: (e) => onChange({ [name]: e.target.value }),
  });

  return (
    <form
      className="c-filter-bar"
      role="search"
      aria-label="Filter vulnerabilities"
      onSubmit={(e) => e.preventDefault()}
    >
      <div className="c-filter-bar__field c-filter-bar__field--search">
        <label htmlFor="filter-search" className="c-filter-bar__label">
          Search
        </label>
        <input
          {...field('search')}
          type="search"
          className="c-input"
          placeholder="CVE, vendor, product, keyword…"
          autoComplete="off"
          spellCheck={false}
        />
      </div>

      <div className="c-filter-bar__field">
        <label htmlFor="filter-vendor" className="c-filter-bar__label">
          Vendor
        </label>
        <select {...field('vendor')} className="c-input">
          <option value="">All vendors</option>
          {vendors.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      <div className="c-filter-bar__field">
        <label htmlFor="filter-cwe" className="c-filter-bar__label">
          CWE
        </label>
        <select {...field('cwe')} className="c-input">
          <option value="">All CWEs</option>
          {cwes.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="c-filter-bar__field">
        <label htmlFor="filter-ransomware" className="c-filter-bar__label">
          Ransomware use
        </label>
        <select {...field('ransomware')} className="c-input">
          <option value="all">Any</option>
          <option value="known">Known</option>
          <option value="unknown">Unknown</option>
        </select>
      </div>

      <div className="c-filter-bar__field">
        <label htmlFor="filter-from" className="c-filter-bar__label">
          Added from
        </label>
        <input {...field('from')} type="date" className="c-input" max={values.to || undefined} />
      </div>

      <div className="c-filter-bar__field">
        <label htmlFor="filter-to" className="c-filter-bar__label">
          Added to
        </label>
        <input {...field('to')} type="date" className="c-input" min={values.from || undefined} />
      </div>

      <div className="c-filter-bar__footer">
        <p className="c-filter-bar__count" aria-live="polite">
          <strong>{resultCount.toLocaleString('en-US')}</strong> of {total.toLocaleString('en-US')}{' '}
          vulnerabilities
        </p>
        <Button onClick={onReset}>Reset filters</Button>
      </div>
    </form>
  );
});

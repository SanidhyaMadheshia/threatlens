import { Vulnerability } from './Vulnerability.js';
import { DAY_MS, startOfUtcDay } from './dates.js';

/** Default (empty) filter object. Exported so UI and URL sync share one shape. */
export const DEFAULT_FILTERS = Object.freeze({
  search: '',
  vendor: '',
  cwe: '',
  ransomware: 'all', // 'all' | 'known' | 'unknown'
  from: '', // ISO date (inclusive) on dateAdded
  to: '', // ISO date (inclusive) on dateAdded
  sortKey: 'dateAdded',
  sortDir: 'desc', // 'asc' | 'desc'
});

export const SORTABLE_KEYS = Object.freeze([
  'cveID',
  'vendorProject',
  'product',
  'vulnerabilityName',
  'dateAdded',
  'dueDate',
]);

const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/**
 * In-memory repository over the CISA KEV catalog.
 * Builds secondary indexes (vendor -> records, CWE -> records) once on load and
 * answers filter/sort/aggregate queries. Pure: no I/O besides the injectable
 * `fetch` in the static `load()` factory, and no mutation of inputs.
 */
export class KevRepository {
  #items;
  #byVendor = new Map();
  #byCwe = new Map();
  #byCve = new Map();
  #meta;

  /**
   * @param {{ vulnerabilities: object[], catalogVersion?: string, dateReleased?: string, title?: string }} catalog
   */
  constructor(catalog) {
    if (!catalog || !Array.isArray(catalog.vulnerabilities)) {
      throw new TypeError('Invalid KEV catalog: expected { vulnerabilities: [] }');
    }
    this.#items = Object.freeze(
      catalog.vulnerabilities.map(Vulnerability.fromRaw).filter((v) => v.cveID),
    );
    this.#meta = Object.freeze({
      title: catalog.title ?? 'CISA Known Exploited Vulnerabilities',
      catalogVersion: catalog.catalogVersion ?? 'unknown',
      dateReleased: catalog.dateReleased ?? '',
    });
    this.#buildIndexes();
  }

  /**
   * Fetch and construct a repository.
   * @param {string} url
   * @param {{ fetchImpl?: typeof fetch, signal?: AbortSignal }} [opts]
   */
  static async load(url, { fetchImpl = globalThis.fetch, signal } = {}) {
    const res = await fetchImpl(url, { signal, headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Failed to load KEV data (HTTP ${res.status})`);
    return new KevRepository(await res.json());
  }

  #buildIndexes() {
    for (const v of this.#items) {
      KevRepository.#push(this.#byVendor, v.vendorProject, v);
      for (const cwe of v.cwes) KevRepository.#push(this.#byCwe, cwe, v);
      this.#byCve.set(v.cveID, v);
    }
  }

  static #push(map, key, value) {
    const list = map.get(key);
    if (list) list.push(value);
    else map.set(key, [value]);
  }

  get size() {
    return this.#items.length;
  }

  get meta() {
    return this.#meta;
  }

  /** @returns {readonly Vulnerability[]} */
  get all() {
    return this.#items;
  }

  /** Vendors sorted alphabetically. */
  get vendors() {
    return [...this.#byVendor.keys()].sort(collator.compare);
  }

  /** CWE ids sorted by frequency (desc). */
  get cwes() {
    return [...this.#byCwe.entries()].sort((a, b) => b[1].length - a[1].length).map(([k]) => k);
  }

  getById(cveID) {
    return this.#byCve.get(cveID) ?? null;
  }

  byVendor(vendor) {
    return this.#byVendor.get(vendor) ?? [];
  }

  byCwe(cwe) {
    return this.#byCwe.get(cwe) ?? [];
  }

  /**
   * Filter + sort. Uses the vendor/CWE index to narrow the candidate set first.
   * @param {Partial<typeof DEFAULT_FILTERS>} filters
   * @returns {Vulnerability[]} a new array
   */
  query(filters = {}) {
    const f = { ...DEFAULT_FILTERS, ...filters };
    let candidates = this.#items;
    if (f.vendor) candidates = this.byVendor(f.vendor);
    if (f.cwe) {
      const cweSet = new Set(this.byCwe(f.cwe));
      candidates = f.vendor ? candidates.filter((v) => cweSet.has(v)) : this.byCwe(f.cwe);
    }

    const terms = f.search.toLowerCase().split(/\s+/).filter(Boolean);
    const fromMs = f.from ? Date.parse(`${f.from}T00:00:00Z`) : null;
    const toMs = f.to ? Date.parse(`${f.to}T00:00:00Z`) : null;

    const result = candidates.filter((v) => {
      if (f.ransomware === 'known' && !v.isRansomwareLinked) return false;
      if (f.ransomware === 'unknown' && v.isRansomwareLinked) return false;
      if (fromMs !== null && !Number.isNaN(fromMs) && (v.dateAddedMs ?? -Infinity) < fromMs)
        return false;
      if (toMs !== null && !Number.isNaN(toMs) && (v.dateAddedMs ?? Infinity) > toMs) return false;
      for (const t of terms) if (!v.searchText.includes(t)) return false;
      return true;
    });

    return KevRepository.sort(result, f.sortKey, f.sortDir);
  }

  /**
   * Stable sort returning a new array. Ties are broken by CVE id.
   * @param {Vulnerability[]} list
   */
  static sort(list, key = 'dateAdded', dir = 'desc') {
    const k = SORTABLE_KEYS.includes(key) ? key : 'dateAdded';
    const sign = dir === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      const primary = collator.compare(a[k] ?? '', b[k] ?? '');
      return sign * (primary !== 0 ? primary : collator.compare(a.cveID, b.cveID));
    });
  }

  /* ------------------------------ aggregates ------------------------------ */

  /**
   * Headline KPIs relative to `now`.
   * @param {Date} [now]
   */
  kpis(now = new Date(), { recentDays = 30, soonDays = 14 } = {}) {
    const today = startOfUtcDay(now);
    const recentCutoff = today - recentDays * DAY_MS;
    let recent = 0;
    let ransomware = 0;
    let overdue = 0;
    let dueSoon = 0;
    for (const v of this.#items) {
      if (v.dateAddedMs !== null && v.dateAddedMs >= recentCutoff) recent += 1;
      if (v.isRansomwareLinked) ransomware += 1;
      const status = v.dueStatus(today, soonDays);
      if (status === 'overdue') overdue += 1;
      else if (status === 'due-soon') dueSoon += 1;
    }
    return { total: this.size, recent, ransomware, overdue, dueSoon, recentDays, soonDays };
  }

  /**
   * Count of KEVs added per calendar month (YYYY-MM), oldest first, gaps filled with 0.
   * @param {number} [lastN] keep only the last N months
   */
  monthlyCounts(lastN) {
    const counts = new Map();
    for (const v of this.#items) {
      if (!v.dateAdded) continue;
      const m = v.dateAdded.slice(0, 7);
      counts.set(m, (counts.get(m) ?? 0) + 1);
    }
    if (counts.size === 0) return [];
    const keys = [...counts.keys()].sort();
    const out = [];
    let [y, mo] = keys[0].split('-').map(Number);
    const [ey, emo] = keys.at(-1).split('-').map(Number);
    while (y < ey || (y === ey && mo <= emo)) {
      const key = `${y}-${String(mo).padStart(2, '0')}`;
      out.push({ label: key, value: counts.get(key) ?? 0 });
      mo += 1;
      if (mo > 12) {
        mo = 1;
        y += 1;
      }
    }
    return lastN ? out.slice(-lastN) : out;
  }

  /** Top N vendors by number of KEVs. */
  topVendors(n = 10) {
    return KevRepository.#topN(this.#byVendor, n);
  }

  /** Top N CWEs by number of KEVs. */
  topCwes(n = 8) {
    return KevRepository.#topN(this.#byCwe, n);
  }

  static #topN(map, n) {
    return [...map.entries()]
      .map(([label, list]) => ({ label, value: list.length }))
      .sort((a, b) => b.value - a.value || collator.compare(a.label, b.label))
      .slice(0, n);
  }
}

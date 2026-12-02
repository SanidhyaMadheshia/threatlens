import { EventEmitter } from './EventEmitter.js';

/**
 * A persisted list of vendor/product terms the user wants to watch.
 * Backed by any Storage-like object (localStorage by default) so it is
 * trivially testable. Emits "change" with the new term list.
 */
export class Watchlist extends EventEmitter {
  static STORAGE_KEY = 'threatlens:watchlist:v1';
  static MAX_TERMS = 50;

  #terms = [];
  #storage;
  #key;

  constructor({ storage = Watchlist.#defaultStorage(), key = Watchlist.STORAGE_KEY } = {}) {
    super();
    this.#storage = storage;
    this.#key = key;
    this.#terms = this.#read();
  }

  static #defaultStorage() {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null; // e.g. disabled storage / privacy mode
    }
  }

  static normalise(term) {
    return typeof term === 'string' ? term.trim().replace(/\s+/g, ' ').slice(0, 80) : '';
  }

  #read() {
    try {
      const raw = this.#storage?.getItem(this.#key);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed)
        ? [...new Set(parsed.map(Watchlist.normalise).filter(Boolean))].slice(
            0,
            Watchlist.MAX_TERMS,
          )
        : [];
    } catch {
      return [];
    }
  }

  #write() {
    try {
      this.#storage?.setItem(this.#key, JSON.stringify(this.#terms));
    } catch {
      /* quota exceeded or storage unavailable - keep in-memory state */
    }
    this.emit('change', this.terms);
  }

  get terms() {
    return [...this.#terms];
  }

  get size() {
    return this.#terms.length;
  }

  has(term) {
    const t = Watchlist.normalise(term).toLowerCase();
    return this.#terms.some((x) => x.toLowerCase() === t);
  }

  /** @returns {boolean} true if added */
  add(term) {
    const t = Watchlist.normalise(term);
    if (!t || this.has(t) || this.#terms.length >= Watchlist.MAX_TERMS) return false;
    this.#terms = [...this.#terms, t];
    this.#write();
    return true;
  }

  remove(term) {
    const t = Watchlist.normalise(term).toLowerCase();
    const next = this.#terms.filter((x) => x.toLowerCase() !== t);
    if (next.length === this.#terms.length) return false;
    this.#terms = next;
    this.#write();
    return true;
  }

  clear() {
    this.#terms = [];
    this.#write();
  }

  /**
   * Does a vulnerability match any watched term (case-insensitive substring
   * on vendor or product)?
   * @param {{ vendorProject: string, product: string }} vuln
   */
  matches(vuln) {
    if (this.#terms.length === 0 || !vuln) return false;
    const vendor = vuln.vendorProject.toLowerCase();
    const product = vuln.product.toLowerCase();
    return this.#terms.some((t) => {
      const term = t.toLowerCase();
      return vendor.includes(term) || product.includes(term);
    });
  }

  /** Filter a list down to watched items. */
  filter(list) {
    return this.#terms.length === 0 ? [] : list.filter((v) => this.matches(v));
  }
}

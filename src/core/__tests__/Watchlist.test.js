import { Watchlist } from '../Watchlist.js';

class MemoryStorage {
  #m = new Map();
  getItem(k) {
    return this.#m.has(k) ? this.#m.get(k) : null;
  }
  setItem(k, v) {
    this.#m.set(k, String(v));
  }
}

describe('Watchlist', () => {
  test('adds, dedupes case-insensitively, removes and persists', () => {
    const storage = new MemoryStorage();
    const w = new Watchlist({ storage });
    expect(w.add(' Microsoft ')).toBe(true);
    expect(w.add('microsoft')).toBe(false);
    expect(w.add('')).toBe(false);
    w.add('Ivanti');
    expect(w.terms).toEqual(['Microsoft', 'Ivanti']);
    expect(new Watchlist({ storage }).terms).toEqual(['Microsoft', 'Ivanti']);
    expect(w.remove('IVANTI')).toBe(true);
    expect(w.remove('nope')).toBe(false);
    expect(w.size).toBe(1);
  });

  test('emits change events', () => {
    const w = new Watchlist({ storage: new MemoryStorage() });
    const fn = jest.fn();
    w.on('change', fn);
    w.add('Cisco');
    w.clear();
    expect(fn.mock.calls).toEqual([[['Cisco']], [[]]]);
  });

  test('matches vendor or product substrings', () => {
    const w = new Watchlist({ storage: new MemoryStorage() });
    w.add('exchange');
    const a = { vendorProject: 'Microsoft', product: 'Exchange Server' };
    const b = { vendorProject: 'Cisco', product: 'IOS' };
    expect(w.matches(a)).toBe(true);
    expect(w.matches(b)).toBe(false);
    expect(w.filter([a, b])).toEqual([a]);
  });

  test('tolerates corrupt storage and missing storage', () => {
    const storage = new MemoryStorage();
    storage.setItem(Watchlist.STORAGE_KEY, '{not json');
    expect(new Watchlist({ storage }).terms).toEqual([]);
    const noStore = new Watchlist({ storage: null });
    expect(noStore.add('x')).toBe(true);
  });
});

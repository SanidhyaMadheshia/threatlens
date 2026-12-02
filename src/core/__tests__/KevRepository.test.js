import { KevRepository, DEFAULT_FILTERS } from '../KevRepository.js';
import { catalog } from './fixtures.js';

const ids = (list) => list.map((v) => v.cveID);

describe('KevRepository', () => {
  let repo;
  beforeEach(() => {
    repo = new KevRepository(catalog);
  });

  test('rejects an invalid catalog', () => {
    expect(() => new KevRepository({})).toThrow(TypeError);
    expect(() => new KevRepository(null)).toThrow(TypeError);
  });

  test('loads records, drops entries without a CVE id and exposes meta', () => {
    expect(repo.size).toBe(4);
    expect(repo.meta.catalogVersion).toBe('2024.03.01');
    expect(Object.isFrozen(repo.all)).toBe(true);
  });

  test('indexes by vendor and CWE', () => {
    expect(ids(repo.byVendor('Microsoft'))).toEqual(['CVE-2024-0001', 'CVE-2023-9999']);
    expect(ids(repo.byCwe('CWE-20')).sort()).toEqual(['CVE-2024-0002', 'CVE-2024-0010']);
    expect(repo.byVendor('Nope')).toEqual([]);
    expect(repo.vendors).toEqual(['Cisco', 'Ivanti', 'Microsoft']);
    expect(repo.cwes[0]).toBe('CWE-20');
    expect(repo.getById('CVE-2024-0002').product).toBe('IOS XE');
    expect(repo.getById('missing')).toBeNull();
  });

  test('default query returns all records sorted by dateAdded desc', () => {
    expect(ids(repo.query())).toEqual([
      'CVE-2024-0010',
      'CVE-2024-0002',
      'CVE-2024-0001',
      'CVE-2023-9999',
    ]);
  });

  test('full-text search is case-insensitive and ANDs multiple terms', () => {
    expect(ids(repo.query({ search: 'exchange' }))).toEqual(['CVE-2023-9999']);
    expect(ids(repo.query({ search: 'MICROSOFT windows' }))).toEqual(['CVE-2024-0001']);
    expect(repo.query({ search: 'microsoft cisco' })).toHaveLength(0);
  });

  test('filters by vendor, CWE, ransomware use and date range', () => {
    expect(ids(repo.query({ vendor: 'Cisco' }))).toEqual(['CVE-2024-0002']);
    expect(ids(repo.query({ cwe: 'CWE-20', vendor: 'Ivanti' }))).toEqual(['CVE-2024-0010']);
    expect(ids(repo.query({ ransomware: 'known' }))).toEqual(['CVE-2024-0002', 'CVE-2023-9999']);
    expect(ids(repo.query({ ransomware: 'unknown' }))).toEqual(['CVE-2024-0010', 'CVE-2024-0001']);
    expect(ids(repo.query({ from: '2024-01-01', to: '2024-02-15' }))).toEqual([
      'CVE-2024-0002',
      'CVE-2024-0001',
    ]);
  });

  test('sorts ascending/descending by arbitrary keys and falls back on bad keys', () => {
    expect(ids(repo.query({ sortKey: 'vendorProject', sortDir: 'asc' }))).toEqual([
      'CVE-2024-0002',
      'CVE-2024-0010',
      'CVE-2023-9999',
      'CVE-2024-0001',
    ]);
    expect(ids(repo.query({ sortKey: 'cveID', sortDir: 'asc' }))[0]).toBe('CVE-2023-9999');
    expect(ids(repo.query({ sortKey: '__proto__' }))).toEqual(ids(repo.query()));
  });

  test('query does not mutate the underlying collection', () => {
    const before = ids(repo.all);
    repo.query({ sortKey: 'cveID', sortDir: 'asc' });
    expect(ids(repo.all)).toEqual(before);
    expect(DEFAULT_FILTERS.sortDir).toBe('desc');
  });

  test('computes KPIs relative to a given date', () => {
    const k = repo.kpis(new Date('2024-03-05T12:00:00Z'));
    expect(k).toMatchObject({ total: 4, recent: 2, ransomware: 2, overdue: 2, dueSoon: 2 });
  });

  test('monthly counts fill gaps with zero', () => {
    expect(repo.monthlyCounts()).toEqual([
      { label: '2023-11', value: 1 },
      { label: '2023-12', value: 0 },
      { label: '2024-01', value: 1 },
      { label: '2024-02', value: 2 },
    ]);
    expect(repo.monthlyCounts(2).map((m) => m.label)).toEqual(['2024-01', '2024-02']);
  });

  test('top vendors / CWEs rank by count then name', () => {
    expect(repo.topVendors(2)).toEqual([
      { label: 'Microsoft', value: 2 },
      { label: 'Cisco', value: 1 },
    ]);
    expect(repo.topCwes(1)).toEqual([{ label: 'CWE-20', value: 2 }]);
  });

  test('static load() uses the injected fetch and surfaces HTTP errors', async () => {
    const ok = jest.fn().mockResolvedValue({ ok: true, json: async () => catalog });
    const loaded = await KevRepository.load('/data/kev.json', { fetchImpl: ok });
    expect(loaded.size).toBe(4);
    expect(ok).toHaveBeenCalledWith('/data/kev.json', expect.any(Object));

    const bad = jest.fn().mockResolvedValue({ ok: false, status: 503 });
    await expect(KevRepository.load('/x', { fetchImpl: bad })).rejects.toThrow('HTTP 503');
  });
});

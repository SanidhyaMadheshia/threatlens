import { FeedService } from '../FeedService.js';

const items = [
  { cveID: 'A', dateAdded: '2024-01-01' },
  { cveID: 'B', dateAdded: '2024-02-01' },
  { cveID: 'C', dateAdded: '2024-03-01' },
];

describe('FeedService', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('emits alerts on an interval and can pause/resume', () => {
    const feed = new FeedService(items, { intervalMs: 1000 });
    const alerts = [];
    feed.on('alert', (a) => alerts.push(a.vuln.cveID));
    feed.start();
    expect(feed.running).toBe(true);
    jest.advanceTimersByTime(2000);
    expect(alerts).toEqual(['A', 'B']);
    feed.pause();
    jest.advanceTimersByTime(5000);
    expect(alerts).toEqual(['A', 'B']);
    feed.toggle();
    jest.advanceTimersByTime(1000);
    expect(alerts).toEqual(['A', 'B', 'C']);
    feed.dispose();
  });

  test('loops by default, ends when loop=false', () => {
    const looping = new FeedService(items, { intervalMs: 10 });
    expect([1, 2, 3, 4].map(() => looping.tick().vuln.cveID)).toEqual(['A', 'B', 'C', 'A']);

    const once = new FeedService(items, { intervalMs: 10, loop: false });
    const end = jest.fn();
    once.on('end', end);
    once.start();
    jest.advanceTimersByTime(40);
    expect(end).toHaveBeenCalledTimes(1);
    expect(once.running).toBe(false);
  });

  test('emits state changes and unique alert ids', () => {
    const feed = new FeedService(items, { intervalMs: 10 });
    const states = [];
    feed.on('state', (s) => states.push(s.running));
    feed.start();
    feed.pause();
    expect(states).toEqual([true, false]);
    const a1 = feed.tick();
    const a2 = feed.tick();
    expect(a1.id).not.toBe(a2.id);
  });

  test('fromRecent replays the newest N, oldest first', () => {
    const feed = FeedService.fromRecent(items, 2, { intervalMs: 10 });
    expect(feed.total).toBe(2);
    expect(feed.tick().vuln.cveID).toBe('B');
    expect(feed.tick().vuln.cveID).toBe('C');
  });

  test('validates arguments and does not start when empty', () => {
    expect(() => new FeedService(null)).toThrow(TypeError);
    expect(() => new FeedService([], { intervalMs: 0 })).toThrow(RangeError);
    expect(new FeedService([]).start().running).toBe(false);
  });
});

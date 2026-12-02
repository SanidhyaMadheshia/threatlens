import { EventEmitter } from './EventEmitter.js';

/**
 * Simulated real-time alert feed. Replays a list of vulnerabilities (most
 * recent first) as "alert" events on an interval, like a push channel from a
 * threat-intel backend would.
 *
 * Events:
 *  - "alert"  (alert: { id, vuln, receivedAt })
 *  - "state"  ({ running: boolean, cursor: number, total: number })
 *  - "end"    () when the replay list is exhausted (if loop = false)
 *
 * Timers are injectable for deterministic tests.
 */
export class FeedService extends EventEmitter {
  #items;
  #intervalMs;
  #loop;
  #cursor = 0;
  #timer = null;
  #seq = 0;
  #timers;

  constructor(
    items,
    {
      intervalMs = 8000,
      loop = true,
      timers = {
        setInterval: globalThis.setInterval.bind(globalThis),
        clearInterval: globalThis.clearInterval.bind(globalThis),
      },
    } = {},
  ) {
    super();
    if (!Array.isArray(items)) throw new TypeError('items must be an array');
    if (!(intervalMs > 0)) throw new RangeError('intervalMs must be > 0');
    this.#items = items;
    this.#intervalMs = intervalMs;
    this.#loop = loop;
    this.#timers = timers;
  }

  /** Factory: replay the `count` most recently added entries, oldest first so the newest arrives last. */
  static fromRecent(vulns, count = 25, opts) {
    const recent = [...vulns]
      .sort((a, b) => (b.dateAdded < a.dateAdded ? -1 : b.dateAdded > a.dateAdded ? 1 : 0))
      .slice(0, count)
      .reverse();
    return new FeedService(recent, opts);
  }

  get running() {
    return this.#timer !== null;
  }

  get cursor() {
    return this.#cursor;
  }

  get total() {
    return this.#items.length;
  }

  get intervalMs() {
    return this.#intervalMs;
  }

  #emitState() {
    this.emit('state', { running: this.running, cursor: this.#cursor, total: this.total });
  }

  start() {
    if (this.running || this.#items.length === 0) return this;
    this.#timer = this.#timers.setInterval(() => this.tick(), this.#intervalMs);
    this.#emitState();
    return this;
  }

  pause() {
    if (!this.running) return this;
    this.#timers.clearInterval(this.#timer);
    this.#timer = null;
    this.#emitState();
    return this;
  }

  toggle() {
    return this.running ? this.pause() : this.start();
  }

  /** Emit the next alert immediately. Public so it can be driven manually. */
  tick() {
    if (this.#cursor >= this.#items.length) {
      if (!this.#loop) {
        this.pause();
        this.emit('end');
        return null;
      }
      this.#cursor = 0;
    }
    const vuln = this.#items[this.#cursor];
    this.#cursor += 1;
    this.#seq += 1;
    const alert = Object.freeze({ id: `${vuln.cveID}#${this.#seq}`, vuln, receivedAt: Date.now() });
    this.emit('alert', alert);
    this.#emitState();
    return alert;
  }

  /** Stop timers and drop all listeners. */
  dispose() {
    this.pause();
    this.removeAllListeners();
  }
}

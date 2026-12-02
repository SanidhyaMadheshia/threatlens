/**
 * Minimal, dependency-free event emitter (observer pattern).
 * Listeners are stored per event in a private Map of Sets so the same
 * handler is never registered twice for an event.
 */
export class EventEmitter {
  #listeners = new Map();

  /**
   * Subscribe to an event.
   * @param {string} event
   * @param {(...args: any[]) => void} listener
   * @returns {() => void} unsubscribe function
   */
  on(event, listener) {
    if (typeof listener !== 'function') throw new TypeError('listener must be a function');
    if (!this.#listeners.has(event)) this.#listeners.set(event, new Set());
    this.#listeners.get(event).add(listener);
    return () => this.off(event, listener);
  }

  /** Subscribe for a single emission. */
  once(event, listener) {
    const wrapper = (...args) => {
      this.off(event, wrapper);
      listener(...args);
    };
    return this.on(event, wrapper);
  }

  off(event, listener) {
    const set = this.#listeners.get(event);
    if (!set) return;
    set.delete(listener);
    if (set.size === 0) this.#listeners.delete(event);
  }

  /** @returns {boolean} true if any listener was called */
  emit(event, ...args) {
    const set = this.#listeners.get(event);
    if (!set || set.size === 0) return false;
    // Copy so listeners that unsubscribe during emit don't disturb iteration.
    for (const listener of [...set]) listener(...args);
    return true;
  }

  listenerCount(event) {
    return this.#listeners.get(event)?.size ?? 0;
  }

  removeAllListeners(event) {
    if (event === undefined) this.#listeners.clear();
    else this.#listeners.delete(event);
  }
}

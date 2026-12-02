import { debounce } from '../debounce.js';

describe('debounce', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('invokes once after the wait with the latest args', () => {
    const fn = jest.fn();
    const d = debounce(fn, 200);
    d('a');
    jest.advanceTimersByTime(100);
    d('b');
    jest.advanceTimersByTime(199);
    expect(fn).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(fn).toHaveBeenCalledWith('b');
  });

  test('cancel prevents invocation; pending reflects state', () => {
    const fn = jest.fn();
    const d = debounce(fn, 50);
    d();
    expect(d.pending()).toBe(true);
    d.cancel();
    expect(d.pending()).toBe(false);
    jest.runAllTimers();
    expect(fn).not.toHaveBeenCalled();
  });

  test('flush invokes immediately and returns the result', () => {
    const d = debounce((x) => x * 2, 1000);
    d(21);
    expect(d.flush()).toBe(42);
    expect(d.flush()).toBeUndefined();
  });

  test('preserves `this`', () => {
    const obj = {
      v: 7,
      get: debounce(function () {
        this.out = this.v;
      }, 10),
    };
    obj.get();
    jest.advanceTimersByTime(10);
    expect(obj.out).toBe(7);
  });
});

import { EventEmitter } from '../EventEmitter.js';

describe('EventEmitter', () => {
  test('on/emit passes arguments and reports whether listeners ran', () => {
    const e = new EventEmitter();
    const fn = jest.fn();
    e.on('x', fn);
    expect(e.emit('x', 1, 2)).toBe(true);
    expect(fn).toHaveBeenCalledWith(1, 2);
    expect(e.emit('nobody')).toBe(false);
  });

  test('on returns an unsubscribe function; off removes listener', () => {
    const e = new EventEmitter();
    const fn = jest.fn();
    const unsub = e.on('x', fn);
    expect(e.listenerCount('x')).toBe(1);
    unsub();
    e.emit('x');
    expect(fn).not.toHaveBeenCalled();
    expect(e.listenerCount('x')).toBe(0);
  });

  test('once fires a single time', () => {
    const e = new EventEmitter();
    const fn = jest.fn();
    e.once('x', fn);
    e.emit('x');
    e.emit('x');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('does not register the same listener twice', () => {
    const e = new EventEmitter();
    const fn = jest.fn();
    e.on('x', fn);
    e.on('x', fn);
    e.emit('x');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('listener removal during emit does not skip others', () => {
    const e = new EventEmitter();
    const b = jest.fn();
    const a = jest.fn(() => e.off('x', b));
    e.on('x', a);
    e.on('x', b);
    e.emit('x');
    expect(b).toHaveBeenCalledTimes(1);
  });

  test('removeAllListeners and type checking', () => {
    const e = new EventEmitter();
    e.on('a', () => {});
    e.on('b', () => {});
    e.removeAllListeners('a');
    expect(e.listenerCount('a')).toBe(0);
    expect(e.listenerCount('b')).toBe(1);
    e.removeAllListeners();
    expect(e.listenerCount('b')).toBe(0);
    expect(() => e.on('a', 'nope')).toThrow(TypeError);
  });
});

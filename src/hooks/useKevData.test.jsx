import { renderHook, waitFor, act } from '@testing-library/react';
import { useKevData } from './useKevData.js';

describe('useKevData', () => {
  test('transitions loading -> success', async () => {
    const loader = jest.fn().mockResolvedValue({ size: 3 });
    const { result } = renderHook(() => useKevData('/x', { loader }));
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.repo.size).toBe(3);
  });

  test('surfaces errors and can retry', async () => {
    const loader = jest
      .fn()
      .mockRejectedValueOnce(new Error('boom'))
      .mockResolvedValue({ size: 1 });
    const { result } = renderHook(() => useKevData('/x', { loader }));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error.message).toBe('boom');
    act(() => result.current.retry());
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(loader).toHaveBeenCalledTimes(2);
  });
});

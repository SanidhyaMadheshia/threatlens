import { useCallback, useEffect, useReducer } from 'react';
import { KevRepository } from '../core/KevRepository.js';

export const KEV_DATA_URL = '/data/kev.json';

const initialState = { status: 'loading', repo: null, error: null, attempt: 0 };

function reducer(state, action) {
  switch (action.type) {
    case 'fetch':
      return { ...state, status: 'loading', error: null };
    case 'success':
      return { ...state, status: 'success', repo: action.repo };
    case 'error':
      return { ...state, status: 'error', error: action.error };
    case 'retry':
      return { ...state, attempt: state.attempt + 1 };
    default:
      throw new Error(`Unknown action ${action.type}`);
  }
}

/**
 * Loads the KEV catalog once and exposes { status, repo, error, retry }.
 * Uses an AbortController so an unmounted component never dispatches.
 */
export function useKevData(url = KEV_DATA_URL, { loader = KevRepository.load } = {}) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'fetch' });
    loader(url, { signal: controller.signal })
      .then((repo) => dispatch({ type: 'success', repo }))
      .catch((error) => {
        if (error?.name !== 'AbortError') dispatch({ type: 'error', error });
      });
    return () => controller.abort();
  }, [url, loader, state.attempt]);

  const retry = useCallback(() => dispatch({ type: 'retry' }), []);
  return { status: state.status, repo: state.repo, error: state.error, retry };
}

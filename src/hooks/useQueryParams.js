import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';

/**
 * Two-way binding between a flat object of string params and the URL query
 * string. Keys equal to their default are omitted so URLs stay short and
 * shareable. Unknown keys are preserved.
 *
 * @template {Record<string, string>} T
 * @param {T} defaults
 * @returns {[T, (patch: Partial<T>, opts?: { replace?: boolean }) => void]}
 */
export function useQueryParams(defaults) {
  const [searchParams, setSearchParams] = useSearchParams();

  const values = useMemo(() => {
    const out = { ...defaults };
    for (const key of Object.keys(defaults)) {
      const v = searchParams.get(key);
      if (v !== null) out[key] = v;
    }
    return out;
  }, [searchParams, defaults]);

  const update = useCallback(
    (patch, { replace = true } = {}) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === null || value === '' || value === defaults[key]) {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          }
          return next;
        },
        { replace },
      );
    },
    [setSearchParams, defaults],
  );

  return [values, update];
}

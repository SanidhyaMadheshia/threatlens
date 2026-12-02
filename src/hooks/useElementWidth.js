import { useCallback, useEffect, useState } from 'react';

/** Tracks an element's content width (ResizeObserver) for responsive SVG. */
export function useElementWidth(fallback = 640) {
  const [node, setNode] = useState(null);
  const [width, setWidth] = useState(fallback);
  const ref = useCallback((el) => setNode(el), []);

  useEffect(() => {
    if (!node) return undefined;
    const measure = () => setWidth(node.clientWidth || fallback);
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [node, fallback]);

  return [ref, width];
}

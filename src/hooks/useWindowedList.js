import { useCallback, useEffect, useState } from 'react';

/**
 * Windowed (virtualised) rendering for fixed-height rows: only the rows in
 * view (+ overscan) are mounted, so 1,800+ rows scroll smoothly.
 *
 * @param {{ count: number, rowHeight: number, overscan?: number, fallbackHeight?: number }} opts
 */
export function useWindowedList({ count, rowHeight, overscan = 8, fallbackHeight = 600 }) {
  const [node, setNode] = useState(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(fallbackHeight);

  const ref = useCallback((el) => setNode(el), []);

  useEffect(() => {
    if (!node) return undefined;
    const measure = () => setViewport(node.clientHeight || fallbackHeight);
    const onScroll = () => setScrollTop(node.scrollTop);
    measure();
    node.addEventListener('scroll', onScroll, { passive: true });
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(node);
    return () => {
      node.removeEventListener('scroll', onScroll);
      ro?.disconnect();
    };
  }, [node, fallbackHeight]);

  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(count, Math.ceil((scrollTop + viewport) / rowHeight) + overscan);

  const scrollToIndex = useCallback(
    (index) => {
      if (!node) return;
      const top = index * rowHeight;
      if (top < node.scrollTop) node.scrollTop = top;
      else if (top + rowHeight > node.scrollTop + node.clientHeight)
        node.scrollTop = top + rowHeight - node.clientHeight;
    },
    [node, rowHeight],
  );

  return {
    ref,
    start,
    end,
    padTop: start * rowHeight,
    padBottom: Math.max(0, (count - end) * rowHeight),
    scrollToIndex,
    resetScroll: useCallback(() => {
      if (node) node.scrollTop = 0;
    }, [node]),
  };
}

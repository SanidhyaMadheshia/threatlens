import { memo, useMemo, useState } from 'react';
import { useElementWidth } from '../hooks/useElementWidth.js';
import { niceTicks } from './chartUtils.js';

const M = { top: 16, right: 16, bottom: 28, left: 40 };

/**
 * Single-series line/area chart hand-built in SVG.
 * Hover / arrow keys move a crosshair with a tooltip. Holds only ephemeral
 * UI state (active index) - data comes in via props.
 */
export const LineChart = memo(function LineChart({
  data,
  height = 260,
  ariaLabel,
  formatLabel = (l) => l,
  valueSuffix = '',
}) {
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);

  const geom = useMemo(() => {
    const innerW = Math.max(10, width - M.left - M.right);
    const innerH = height - M.top - M.bottom;
    const ticks = niceTicks(Math.max(...data.map((d) => d.value), 1));
    const yMax = ticks.at(-1);
    const step = data.length > 1 ? innerW / (data.length - 1) : 0;
    const pts = data.map((d, i) => ({
      ...d,
      x: M.left + i * step,
      y: M.top + innerH - (d.value / yMax) * innerH,
    }));
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('');
    const base = M.top + innerH;
    const area = pts.length ? `${line}L${pts.at(-1).x},${base}L${pts[0].x},${base}Z` : '';
    const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(innerW / 64))));
    return { innerW, innerH, ticks, yMax, pts, line, area, base, step, labelEvery };
  }, [data, width, height]);

  if (data.length === 0) return null;

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * width;
    const i = geom.step ? Math.round((x - M.left) / geom.step) : 0;
    setActive(Math.min(data.length - 1, Math.max(0, i)));
  };

  const onKey = (e) => {
    if (e.key === 'ArrowRight') setActive((i) => Math.min(data.length - 1, (i ?? -1) + 1));
    else if (e.key === 'ArrowLeft') setActive((i) => Math.max(0, (i ?? data.length) - 1));
    else if (e.key === 'Escape') setActive(null);
    else return;
    e.preventDefault();
  };

  const p = active !== null ? geom.pts[active] : null;

  return (
    <div className="c-chart" ref={ref}>
      <svg
        className="c-chart__svg"
        width={width}
        height={height}
        role="img"
        aria-label={ariaLabel}
        tabIndex={0}
        onMouseMove={onMove}
        onMouseLeave={() => setActive(null)}
        onKeyDown={onKey}
        onBlur={() => setActive(null)}
      >
        <g className="c-chart__grid">
          {geom.ticks.map((t) => {
            const y = M.top + geom.innerH - (t / geom.yMax) * geom.innerH;
            return (
              <g key={t}>
                <line x1={M.left} x2={M.left + geom.innerW} y1={y} y2={y} />
                <text
                  className="c-chart__axis-label"
                  x={M.left - 8}
                  y={y}
                  dy="0.32em"
                  textAnchor="end"
                >
                  {t}
                </text>
              </g>
            );
          })}
        </g>
        <path className="c-chart__area" d={geom.area} />
        <path className="c-chart__line" d={geom.line} />
        {geom.pts.map((pt, i) =>
          i % geom.labelEvery === 0 ? (
            <text
              key={pt.label}
              className="c-chart__axis-label"
              x={pt.x}
              y={height - 8}
              textAnchor="middle"
            >
              {formatLabel(pt.label)}
            </text>
          ) : null,
        )}
        {p && (
          <g className="c-chart__focus" aria-hidden="true">
            <line x1={p.x} x2={p.x} y1={M.top} y2={geom.base} />
            <circle cx={p.x} cy={p.y} r={5} />
          </g>
        )}
      </svg>
      {p && (
        <div
          className="c-chart__tooltip"
          role="status"
          style={{
            left: Math.min(Math.max(p.x, 70), width - 70),
            top: Math.max(0, p.y - 56),
          }}
        >
          <span className="c-chart__tooltip-label">{formatLabel(p.label)}</span>
          <strong>
            {p.value}
            {valueSuffix}
          </strong>
        </div>
      )}
    </div>
  );
});

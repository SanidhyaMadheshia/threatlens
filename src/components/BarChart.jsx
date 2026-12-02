import { memo, useMemo, useState } from 'react';
import { useElementWidth } from '../hooks/useElementWidth.js';

const ROW = 30;
const GAP = 2;

/**
 * Horizontal ranked bar chart in SVG. Bars are keyboard-focusable and
 * `onSelect(label)` fires on click / Enter (used to drill into the Explorer).
 */
export const BarChart = memo(function BarChart({ data, ariaLabel, onSelect, labelWidth = 150 }) {
  const [ref, width] = useElementWidth();
  const [active, setActive] = useState(null);

  const { max, total } = useMemo(
    () => ({
      max: Math.max(...data.map((d) => d.value), 1),
      total: data.reduce((s, d) => s + d.value, 0),
    }),
    [data],
  );

  const lw = Math.min(labelWidth, width * 0.38);
  const valueW = 44;
  const barMax = Math.max(10, width - lw - valueW - 8);
  const height = data.length * (ROW + GAP);

  return (
    <div className="c-chart" ref={ref}>
      <svg
        className="c-chart__svg"
        width={width}
        height={height}
        role="list"
        aria-label={ariaLabel}
      >
        {data.map((d, i) => {
          const y = i * (ROW + GAP);
          const w = Math.max(2, (d.value / max) * barMax);
          const isActive = active === i;
          return (
            <g
              key={d.label}
              role="listitem"
              className={`c-chart__bar-row${isActive ? ' is-active' : ''}${onSelect ? ' is-clickable' : ''}`}
              transform={`translate(0, ${y})`}
              tabIndex={onSelect ? 0 : undefined}
              aria-label={`${d.label}: ${d.value}${onSelect ? '. Press Enter to explore.' : ''}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onClick={onSelect ? () => onSelect(d.label) : undefined}
              onKeyDown={
                onSelect
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect(d.label);
                      }
                    }
                  : undefined
              }
            >
              {/* full-row hit target, bigger than the mark */}
              <rect className="c-chart__hit" x={0} y={0} width={width} height={ROW} />
              <text
                className="c-chart__bar-label"
                x={lw - 8}
                y={ROW / 2}
                dy="0.32em"
                textAnchor="end"
              >
                {d.label.length > 22 ? `${d.label.slice(0, 21)}…` : d.label}
              </text>
              <rect className="c-chart__bar" x={lw} y={7} width={w} height={ROW - 14} rx={4} />
              <text className="c-chart__bar-value" x={lw + w + 6} y={ROW / 2} dy="0.32em">
                {d.value}
              </text>
            </g>
          );
        })}
      </svg>
      {active !== null && data[active] && (
        <div
          className="c-chart__tooltip"
          role="status"
          style={{
            left: Math.min(lw + 80, width - 70),
            top: Math.max(0, active * (ROW + GAP) - 44),
          }}
        >
          <span className="c-chart__tooltip-label">{data[active].label}</span>
          <strong>
            {data[active].value} · {((data[active].value / total) * 100).toFixed(1)}%
          </strong>
        </div>
      )}
    </div>
  );
});

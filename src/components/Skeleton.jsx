/** Loading placeholder. `lines` renders a text-block skeleton. */
export function Skeleton({ height = 16, width = '100%', lines = 1, className = '' }) {
  return (
    <div className={`c-skeleton-group ${className}`} aria-hidden="true">
      {Array.from({ length: lines }, (_, i) => (
        <div
          key={i}
          className="c-skeleton"
          style={{ height, width: i === lines - 1 && lines > 1 ? '60%' : width }}
        />
      ))}
    </div>
  );
}

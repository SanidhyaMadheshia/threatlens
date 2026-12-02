import { Skeleton } from './Skeleton.jsx';

/** Full-page loading placeholder that mirrors the dashboard layout. */
export function PageSkeleton({ label = 'Loading threat intelligence data…' }) {
  return (
    <div className="o-stack o-stack--lg" role="status" aria-live="polite">
      <span className="u-visually-hidden">{label}</span>
      <Skeleton height={32} width="40%" />
      <div className="o-grid">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} height={104} />
        ))}
      </div>
      <div className="o-grid o-grid--charts">
        <Skeleton height={300} />
        <Skeleton height={300} />
      </div>
    </div>
  );
}

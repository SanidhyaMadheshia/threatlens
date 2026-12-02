/** Small status/label pill. `tone` maps to a BEM modifier. Text label always present (never colour alone). */
export function Badge({ tone = 'neutral', children, title }) {
  return (
    <span className={`c-badge c-badge--${tone}`} title={title}>
      {children}
    </span>
  );
}

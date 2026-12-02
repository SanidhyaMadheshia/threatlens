/**
 * Frame for a chart: title, optional controls, the chart, and a
 * "View as table" disclosure so the data is never visual-only.
 */
export function ChartCard({
  title,
  description,
  controls,
  children,
  data,
  valueLabel = 'Count',
  className = '',
}) {
  const titleId = `chart-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section className={`c-chart-card ${className}`} aria-labelledby={titleId}>
      <header className="c-chart-card__header">
        <div>
          <h2 id={titleId} className="c-chart-card__title">
            {title}
          </h2>
          {description && <p className="c-chart-card__desc">{description}</p>}
        </div>
        {controls}
      </header>
      <div className="c-chart-card__body">{children}</div>
      {data && (
        <details className="c-chart-card__table">
          <summary>View as table</summary>
          <div className="c-chart-card__table-scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Label</th>
                  <th scope="col">{valueLabel}</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.label}>
                    <td>{d.label}</td>
                    <td>{d.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

import { Badge } from './Badge.jsx';

const STATUS_LABEL = {
  overdue: ['critical', 'Past due date'],
  'due-soon': ['warning', 'Due soon'],
  'on-track': ['good', 'On track'],
  unknown: ['neutral', 'No due date'],
};

/**
 * Full record view. All feed text is rendered as React text nodes (escaped);
 * reference links are restricted to https URLs and open with noopener.
 */
export function VulnDetail({ vuln, status, watched }) {
  const [tone, label] = STATUS_LABEL[status] ?? STATUS_LABEL.unknown;
  return (
    <article className="c-detail">
      <p className="c-detail__name">{vuln.vulnerabilityName}</p>
      <div className="o-cluster">
        <Badge tone={tone}>{label}</Badge>
        {vuln.isRansomwareLinked ? (
          <Badge tone="critical">Ransomware: known use</Badge>
        ) : (
          <Badge>Ransomware: unknown</Badge>
        )}
        {watched && <Badge tone="info">★ Watched</Badge>}
      </div>

      <dl className="c-detail__grid">
        <dt>Vendor</dt>
        <dd>{vuln.vendorProject}</dd>
        <dt>Product</dt>
        <dd>{vuln.product}</dd>
        <dt>Date added</dt>
        <dd>
          <time dateTime={vuln.dateAdded}>{vuln.dateAdded}</time>
        </dd>
        <dt>Due date</dt>
        <dd>
          <time dateTime={vuln.dueDate}>{vuln.dueDate || '—'}</time>
        </dd>
        <dt>CWEs</dt>
        <dd>{vuln.cwes.length ? vuln.cwes.join(', ') : '—'}</dd>
      </dl>

      <section className="c-detail__section">
        <h3>Description</h3>
        <p>{vuln.shortDescription}</p>
      </section>
      <section className="c-detail__section">
        <h3>Required action</h3>
        <p>{vuln.requiredAction}</p>
      </section>
      {vuln.referenceUrls.length > 0 && (
        <section className="c-detail__section">
          <h3>References</h3>
          <ul className="c-detail__links">
            {vuln.referenceUrls.map((url) => (
              <li key={url}>
                <a href={url} target="_blank" rel="noopener noreferrer">
                  {url}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

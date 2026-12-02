/** Removable tag list for watchlist terms. */
export function TermList({ terms, onRemove }) {
  if (terms.length === 0) return null;
  return (
    <ul className="c-tags" role="list" aria-label="Watched terms">
      {terms.map((t) => (
        <li key={t} className="c-tags__item">
          <span>{t}</span>
          <button
            type="button"
            className="c-tags__remove"
            onClick={() => onRemove(t)}
            aria-label={`Remove ${t} from watchlist`}
          >
            ✕
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Empty / error state panel. */
export function StateMessage({ kind = 'empty', title, children, action }) {
  return (
    <div className={`c-state c-state--${kind}`} role={kind === 'error' ? 'alert' : 'status'}>
      <p className="c-state__icon" aria-hidden="true">
        {kind === 'error' ? '!' : '∅'}
      </p>
      <h3 className="c-state__title">{title}</h3>
      {children && <div className="c-state__body">{children}</div>}
      {action && <div className="c-state__action">{action}</div>}
    </div>
  );
}

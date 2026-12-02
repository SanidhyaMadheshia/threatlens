import styles from './Toast.module.scss';

/** One alert toast. */
export function Toast({ alert, watched, onOpen, onDismiss }) {
  const { vuln } = alert;
  return (
    <div className={`${styles.toast} ${watched ? styles.watched : ''}`}>
      <span className={styles.eyebrow}>{watched ? '★ Watchlist match' : 'New KEV alert'}</span>
      <button
        type="button"
        className={styles.close}
        onClick={() => onDismiss(alert.id)}
        aria-label={`Dismiss ${vuln.cveID}`}
      >
        ✕
      </button>
      <button type="button" className={styles.title} onClick={() => onOpen(vuln.cveID)}>
        {vuln.cveID} · {vuln.vendorProject} {vuln.product}
      </button>
      <span className={styles.meta}>{vuln.vulnerabilityName}</span>
    </div>
  );
}

/** Live region holding the toast stack. */
export function ToastStack({ children }) {
  return (
    <section className={styles.stack} aria-live="polite" aria-label="Live alerts">
      {children}
    </section>
  );
}

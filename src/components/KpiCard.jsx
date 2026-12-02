import { memo } from 'react';
import styles from './KpiCard.module.scss';

const nf = new Intl.NumberFormat('en-US');

/** Headline number tile. */
export const KpiCard = memo(function KpiCard({ label, value, hint, tone = 'neutral' }) {
  return (
    <article
      className={`${styles.card} ${styles[tone] ?? ''}`}
      aria-label={`${label}: ${nf.format(value)}`}
    >
      <h3 className={styles.label}>{label}</h3>
      <p className={styles.value}>{nf.format(value)}</p>
      {hint && <p className={styles.hint}>{hint}</p>}
    </article>
  );
});

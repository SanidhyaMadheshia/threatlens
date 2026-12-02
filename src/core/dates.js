/** Small date helpers working on ISO `YYYY-MM-DD` strings in UTC. */
const DAY_MS = 86_400_000;

export function parseIsoDate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return null;
  const t = Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(t) ? null : t;
}

export function startOfUtcDay(date = new Date()) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

export function daysBetween(fromMs, toMs) {
  return Math.round((toMs - fromMs) / DAY_MS);
}

export function toIsoDate(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

export { DAY_MS };

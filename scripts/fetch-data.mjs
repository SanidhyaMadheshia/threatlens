#!/usr/bin/env node
/**
 * Downloads the CISA Known Exploited Vulnerabilities (KEV) catalog into
 * public/data/kev.json so the app can load it from the same origin (no CORS).
 *
 * Usage: npm run fetch-data
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FEED_URL =
  'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_FILE = resolve(__dirname, '..', 'public', 'data', 'kev.json');
const MAX_BYTES = 25 * 1024 * 1024; // sanity cap: the feed is ~2 MB

async function main() {
  console.log(`Fetching ${FEED_URL} ...`);
  const res = await fetch(FEED_URL, {
    headers: { 'User-Agent': 'threatlens-fetch-data/1.0', Accept: 'application/json' },
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);

  const text = await res.text();
  if (text.length > MAX_BYTES) throw new Error(`Response too large (${text.length} bytes)`);

  const json = JSON.parse(text);
  if (!Array.isArray(json.vulnerabilities)) {
    throw new Error('Unexpected feed shape: missing "vulnerabilities" array');
  }

  await mkdir(dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(json));
  console.log(
    `Saved ${json.vulnerabilities.length} KEV records (catalog ${json.catalogVersion}, ` +
      `released ${json.dateReleased}) -> ${OUT_FILE}`,
  );
}

main().catch((err) => {
  console.error(`fetch-data failed: ${err.message}`);
  process.exitCode = 1;
});

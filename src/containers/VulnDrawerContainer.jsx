import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from '../components/Button.jsx';
import { Drawer } from '../components/Drawer.jsx';
import { VulnDetail } from '../components/VulnDetail.jsx';
import { useWatchlist } from './providers/WatchlistProvider.jsx';

/**
 * Drawer driven by the `?cve=` query param, so a detail view is a shareable
 * URL and the browser Back button closes it.
 */
export function VulnDrawerContainer({ repo }) {
  const [params, setParams] = useSearchParams();
  const { matches, add, watchlist } = useWatchlist();
  const [copied, setCopied] = useState(false);
  const cve = params.get('cve');
  const vuln = cve ? repo.getById(cve) : null;

  useEffect(() => setCopied(false), [cve]);

  const close = useCallback(() => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        next.delete('cve');
        return next;
      },
      { replace: false },
    );
  }, [setParams]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(vuln.cveID);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  if (!vuln) return null;
  const watched = matches(vuln);

  return (
    <Drawer
      open
      title={vuln.cveID}
      onClose={close}
      footer={
        <>
          <Button variant="primary" onClick={copy}>
            {copied ? 'Copied ✓' : 'Copy CVE ID'}
          </Button>
          <a
            className="c-button c-button--ghost"
            href={vuln.nvdUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            View on NVD ↗
          </a>
          {!watchlist.has(vuln.vendorProject) && (
            <Button onClick={() => add(vuln.vendorProject)}>★ Watch {vuln.vendorProject}</Button>
          )}
          <span className="u-visually-hidden" aria-live="polite">
            {copied ? 'CVE ID copied to clipboard' : ''}
          </span>
        </>
      }
    >
      <VulnDetail vuln={vuln} status={vuln.dueStatus(Date.now())} watched={watched} />
    </Drawer>
  );
}

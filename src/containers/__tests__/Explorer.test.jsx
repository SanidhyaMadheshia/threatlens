import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { KevRepository } from '../../core/KevRepository.js';
import { Watchlist } from '../../core/Watchlist.js';
import { catalog } from '../../core/__tests__/fixtures.js';
import { Explorer } from '../ExplorerContainer.jsx';
import { WatchlistProvider } from '../providers/WatchlistProvider.jsx';

const repo = new KevRepository(catalog);

function LocationProbe() {
  const loc = useLocation();
  return <output data-testid="location">{loc.search}</output>;
}

const memStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
};

function renderExplorer(url = '/explorer') {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <WatchlistProvider watchlist={new Watchlist({ storage: memStorage() })}>
        <Explorer repo={repo} />
        <LocationProbe />
      </WatchlistProvider>
    </MemoryRouter>,
  );
}

const rowCount = () => screen.getAllByRole('row').length - 1;

describe('Explorer container', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test('hydrates filters from the URL (shareable links)', () => {
    renderExplorer('/explorer?vendor=Microsoft&ransomware=known');
    expect(screen.getByLabelText('Vendor')).toHaveValue('Microsoft');
    expect(rowCount()).toBe(1);
    expect(screen.getByText('Exchange SSRF')).toBeInTheDocument();
  });

  test('debounces search before filtering and writing the URL', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderExplorer();
    expect(rowCount()).toBe(4);
    await user.type(screen.getByLabelText('Search'), 'ivanti');
    expect(rowCount()).toBe(4); // not yet applied
    act(() => jest.advanceTimersByTime(300));
    expect(rowCount()).toBe(1);
    expect(screen.getByTestId('location')).toHaveTextContent('?search=ivanti');
  });

  test('row click opens the detail drawer via ?cve= and Esc closes it', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderExplorer();
    await user.click(screen.getByText('Ivanti Auth Bypass'));
    expect(screen.getByRole('dialog', { name: 'CVE-2024-0010' })).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('cve=CVE-2024-0010');
    expect(screen.getByRole('link', { name: /view on nvd/i })).toHaveAttribute(
      'href',
      'https://nvd.nist.gov/vuln/detail/CVE-2024-0010',
    );
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  test('shows an empty state and reset restores all rows', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderExplorer('/explorer?search=nothing-matches-this');
    expect(screen.getByText(/no vulnerabilities match/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    act(() => jest.advanceTimersByTime(300));
    expect(rowCount()).toBe(4);
    expect(screen.getByTestId('location')).toBeEmptyDOMElement();
  });
});

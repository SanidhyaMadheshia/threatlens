import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { KevRepository } from '../../core/KevRepository.js';
import { catalog } from '../../core/__tests__/fixtures.js';
import { DataTable } from '../DataTable.jsx';

const repo = new KevRepository(catalog);

/** Minimal stateful harness, mirroring how the Explorer container drives the table. */
function Harness({ onRowClick = () => {}, isHighlighted }) {
  const [sort, setSort] = useState({ key: 'dateAdded', dir: 'desc' });
  const rows = KevRepository.sort(repo.all, sort.key, sort.dir);
  return (
    <DataTable
      rows={rows}
      sortKey={sort.key}
      sortDir={sort.dir}
      onSort={(key) =>
        setSort((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }))
      }
      onRowClick={onRowClick}
      isHighlighted={isHighlighted}
    />
  );
}

const firstColumn = () =>
  screen
    .getAllByRole('row')
    .slice(1)
    .map((r) => within(r).getAllByRole('cell')[0].textContent.replace('★', ''));

describe('<DataTable />', () => {
  test('renders rows and exposes aria-sort on the active column', () => {
    render(<Harness />);
    expect(firstColumn()).toEqual([
      'CVE-2024-0010',
      'CVE-2024-0002',
      'CVE-2024-0001',
      'CVE-2023-9999',
    ]);
    expect(screen.getByRole('columnheader', { name: /added/i })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });

  test('clicking a header sorts and toggles direction', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const vendorBtn = screen.getByRole('button', { name: /vendor/i });
    await user.click(vendorBtn);
    expect(firstColumn()).toEqual([
      'CVE-2024-0002',
      'CVE-2024-0010',
      'CVE-2023-9999',
      'CVE-2024-0001',
    ]);
    expect(screen.getByRole('columnheader', { name: /vendor/i })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    await user.click(vendorBtn);
    expect(firstColumn()[0]).toBe('CVE-2024-0001');
    expect(screen.getByRole('columnheader', { name: /vendor/i })).toHaveAttribute(
      'aria-sort',
      'descending',
    );
  });

  test('rows open on click and on Enter, and watched rows are flagged', async () => {
    const user = userEvent.setup();
    const onRowClick = jest.fn();
    render(<Harness onRowClick={onRowClick} isHighlighted={(r) => r.vendorProject === 'Cisco'} />);
    await user.click(screen.getByText('Cisco IOS XE Web UI RCE'));
    expect(onRowClick).toHaveBeenLastCalledWith(
      expect.objectContaining({ cveID: 'CVE-2024-0002' }),
    );

    const row = screen.getByRole('row', { name: /CVE-2023-9999/ });
    row.focus();
    await user.keyboard('{Enter}');
    expect(onRowClick).toHaveBeenLastCalledWith(
      expect.objectContaining({ cveID: 'CVE-2023-9999' }),
    );
    expect(screen.getByRole('row', { name: /CVE-2024-0002.*on watchlist/ })).toHaveClass(
      'c-table__row--watched',
    );
  });

  test('virtualises large result sets', () => {
    const big = new KevRepository({
      vulnerabilities: Array.from({ length: 1500 }, (_, i) => ({
        cveID: `CVE-2020-${String(i).padStart(5, '0')}`,
        vendorProject: 'V',
        product: 'P',
        dateAdded: '2020-01-01',
      })),
    });
    render(
      <DataTable
        rows={big.all}
        sortKey="cveID"
        sortDir="asc"
        onSort={() => {}}
        onRowClick={() => {}}
      />,
    );
    const rendered = screen.getAllByRole('row', { name: /CVE-2020/ });
    expect(rendered.length).toBeGreaterThan(5);
    expect(rendered.length).toBeLessThan(60);
    expect(screen.getByRole('table')).toHaveAttribute('aria-rowcount', '1501');
  });
});

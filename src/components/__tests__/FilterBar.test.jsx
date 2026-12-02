import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DEFAULT_FILTERS } from '../../core/KevRepository.js';
import { FilterBar } from '../FilterBar.jsx';

const setup = (overrides = {}) => {
  const props = {
    values: { ...DEFAULT_FILTERS },
    vendors: ['Cisco', 'Microsoft'],
    cwes: ['CWE-20', 'CWE-78'],
    onChange: jest.fn(),
    onReset: jest.fn(),
    resultCount: 12,
    total: 1810,
    ...overrides,
  };
  render(<FilterBar {...props} />);
  return props;
};

describe('<FilterBar />', () => {
  test('renders labelled controls and the result count', () => {
    setup();
    expect(screen.getByRole('search', { name: /filter vulnerabilities/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Search')).toBeInTheDocument();
    expect(screen.getByLabelText('Vendor')).toBeInTheDocument();
    expect(screen.getByLabelText('CWE')).toBeInTheDocument();
    expect(screen.getByLabelText('Ransomware use')).toBeInTheDocument();
    expect(screen.getByText(/of 1,810 vulnerabilities/)).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Microsoft' })).toBeInTheDocument();
  });

  test('emits a patch for each changed field', async () => {
    const user = userEvent.setup();
    const { onChange } = setup();
    await user.selectOptions(screen.getByLabelText('Vendor'), 'Cisco');
    expect(onChange).toHaveBeenLastCalledWith({ vendor: 'Cisco' });
    await user.selectOptions(screen.getByLabelText('Ransomware use'), 'known');
    expect(onChange).toHaveBeenLastCalledWith({ ransomware: 'known' });
    fireEvent.change(screen.getByLabelText('Added from'), { target: { value: '2024-01-01' } });
    expect(onChange).toHaveBeenLastCalledWith({ from: '2024-01-01' });
    await user.type(screen.getByLabelText('Search'), 'x');
    expect(onChange).toHaveBeenLastCalledWith({ search: 'x' });
  });

  test('is controlled by `values` and reset calls onReset', async () => {
    const user = userEvent.setup();
    const { onReset } = setup({ values: { ...DEFAULT_FILTERS, search: 'ivanti', cwe: 'CWE-78' } });
    expect(screen.getByLabelText('Search')).toHaveValue('ivanti');
    expect(screen.getByLabelText('CWE')).toHaveValue('CWE-78');
    await user.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});

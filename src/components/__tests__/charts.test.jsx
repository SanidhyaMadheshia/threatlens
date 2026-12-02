import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BarChart } from '../BarChart.jsx';
import { niceTicks } from '../chartUtils.js';
import { LineChart } from '../LineChart.jsx';

const data = [
  { label: '2024-01', value: 10 },
  { label: '2024-02', value: 25 },
  { label: '2024-03', value: 5 },
];

describe('charts', () => {
  test('niceTicks produces round, covering ticks', () => {
    expect(niceTicks(23)).toEqual([0, 10, 20, 30]);
    expect(niceTicks(0)).toEqual([0, 1]);
    expect(niceTicks(87).at(-1)).toBeGreaterThanOrEqual(87);
  });

  test('LineChart renders an accessible SVG and a keyboard-driven tooltip', async () => {
    const user = userEvent.setup();
    render(<LineChart data={data} ariaLabel="Monthly KEVs" />);
    const svg = screen.getByRole('img', { name: 'Monthly KEVs' });
    svg.focus();
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(screen.getByRole('status')).toHaveTextContent('2024-0225');
  });

  test('BarChart bars are focusable and selectable with Enter', async () => {
    const user = userEvent.setup();
    const onSelect = jest.fn();
    render(
      <BarChart
        data={[
          { label: 'Microsoft', value: 9 },
          { label: 'Cisco', value: 4 },
        ]}
        onSelect={onSelect}
        ariaLabel="Vendors"
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    items[1].focus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith('Cisco');
  });
});

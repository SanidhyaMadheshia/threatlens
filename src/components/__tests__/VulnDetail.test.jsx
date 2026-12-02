import { render, screen } from '@testing-library/react';
import { Vulnerability } from '../../core/Vulnerability.js';
import { raw } from '../../core/__tests__/fixtures.js';
import { VulnDetail } from '../VulnDetail.jsx';

describe('<VulnDetail />', () => {
  test('renders untrusted feed text as text, never as HTML', () => {
    const vuln = Vulnerability.fromRaw(
      raw({ shortDescription: '<img src=x onerror="alert(1)"><b>bold</b>' }),
    );
    const { container } = render(<VulnDetail vuln={vuln} status="overdue" />);
    expect(screen.getByText('<img src=x onerror="alert(1)"><b>bold</b>')).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
  });

  test('reference links open safely in a new tab', () => {
    const vuln = Vulnerability.fromRaw(raw({}));
    render(<VulnDetail vuln={vuln} status="on-track" />);
    const link = screen.getByRole('link', { name: 'https://example.com/a' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(screen.getByText('On track')).toBeInTheDocument();
  });
});

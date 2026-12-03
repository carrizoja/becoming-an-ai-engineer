import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import SampleIsland, { formatVerificationStatus } from '../../src/components/SampleIsland';

describe('SampleIsland smoke suite', () => {
  it('formats verification status messages from count', () => {
    expect(formatVerificationStatus(0)).toBe('Ready to verify interactive island hydration.');
    expect(formatVerificationStatus(2)).toBe('Interactive checks completed: 2');
  });

  it('renders the React island and updates state on interaction', () => {
    render(<SampleIsland />);

    expect(screen.getByTestId('island-status')).toHaveTextContent(
      'Ready to verify interactive island hydration.'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Run interactive check' }));

    expect(screen.getByTestId('island-status')).toHaveTextContent(
      'Interactive checks completed: 1'
    );
  });
});

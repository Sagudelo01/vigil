import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { CodeViewer } from '@/components/CodeViewer';

describe('CodeViewer', () => {
  const content = ['line one', 'line two', 'line three', 'line four', 'line five'].join('\n');

  it('marks the finding line', () => {
    render(<CodeViewer content={content} line={3} column={1} />);
    const marked = screen.getByText('line three').closest('[aria-current]');
    expect(marked).toHaveAttribute('aria-current', 'true');
  });

  it('shows surrounding context without marking other lines', () => {
    render(<CodeViewer content={content} line={3} column={1} />);
    expect(screen.getByText('line two').closest('[aria-current]')).toBeNull();
    expect(screen.getByText('line four')).toBeInTheDocument();
  });
});

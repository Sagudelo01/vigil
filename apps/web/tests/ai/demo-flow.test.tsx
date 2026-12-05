import { describe, expect, it } from 'vitest';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Finding } from '@sagudelo01/vigil';
import { Results } from '@/components/Results';
import type { AnalyzeResponse } from '@/lib/types';
import { renderWithI18n as render } from '../render';

const finding: Finding = {
  ruleId: 'no-sql-concatenation',
  severity: 'error',
  message: 'SQL built from untrusted input.',
  file: 'example.ts',
  line: 4,
  column: 17,
  snippet: 'const query = "SELECT * FROM users WHERE id = " + id;',
};

const data: AnalyzeResponse = {
  result: { findings: [finding], filesAnalyzed: 1, counts: { error: 1, warning: 0, info: 0 } },
  sources: {},
  rules: [],
};

describe('demo explanation flow', () => {
  it('shows a preloaded explanation without an API key', async () => {
    const user = userEvent.setup();
    render(<Results data={data} demo />);

    await user.click(screen.getByRole('button', { name: 'Explain' }));

    await waitFor(() => expect(screen.getByText(/concatenating user input/)).toBeInTheDocument());
    expect(screen.getByText('demo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy' })).toBeInTheDocument();
  });

  it('hides the explain button and shows a hint without a key outside demo', () => {
    render(<Results data={data} demo={false} />);
    expect(screen.queryByRole('button', { name: 'Explain' })).not.toBeInTheDocument();
    expect(
      screen.getByText(/Enter an API key in the panel above to explain findings/),
    ).toBeInTheDocument();
  });
});

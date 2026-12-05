import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithI18n as render } from '../render';
import { Analyzer } from '@/components/Analyzer';
import type { AnalyzeResponse } from '@/lib/types';

const sampleResponse: AnalyzeResponse = {
  result: {
    findings: [
      {
        ruleId: 'no-eval',
        severity: 'error',
        message: 'Avoid eval.',
        file: 'input.ts',
        line: 1,
        column: 11,
        snippet: 'const x = eval(a);',
      },
    ],
    filesAnalyzed: 1,
    counts: { error: 1, warning: 0, info: 0 },
  },
  sources: { 'input.ts': 'const x = eval(a);' },
  rules: [{ id: 'no-eval', severity: 'error', description: 'eval' }],
};

afterEach(() => vi.unstubAllGlobals());

describe('Analyzer', () => {
  it('submits pasted code and renders findings', async () => {
    const fetchMock = vi.fn(
      async (_input: RequestInfo | URL, _init?: RequestInit) =>
        new Response(JSON.stringify(sampleResponse), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<Analyzer />);
    fireEvent.change(screen.getByLabelText('Source code'), {
      target: { value: 'const x = eval(a);' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Analyze' }));

    await waitFor(() => expect(screen.getByText('Avoid eval.')).toBeInTheDocument());
    const init = fetchMock.mock.calls[0]?.[1];
    expect(JSON.parse((init?.body as string) ?? '{}').mode).toBe('content');
  });

  it('shows an error message when the API fails', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ error: 'Repository not found.' }), { status: 404 }),
      ),
    );

    render(<Analyzer />);
    await userEvent.click(screen.getByRole('tab', { name: 'GitHub repository' }));
    fireEvent.change(screen.getByLabelText('Public repository URL'), {
      target: { value: 'https://github.com/owner/missing' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Analyze' }));

    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent('Repository not found.'),
    );
  });

  it('switches to the github tab', async () => {
    render(<Analyzer />);
    await userEvent.click(screen.getByRole('tab', { name: 'GitHub repository' }));
    expect(screen.getByLabelText('Public repository URL')).toBeInTheDocument();
  });
});

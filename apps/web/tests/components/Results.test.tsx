import { describe, expect, it } from 'vitest';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithI18n as render } from '../render';
import type { Finding } from '@sagudelo01/vigil';
import { Results } from '@/components/Results';
import type { AnalyzeResponse } from '@/lib/types';

function finding(partial: Partial<Finding>): Finding {
  return {
    ruleId: 'no-eval',
    severity: 'error',
    message: 'Avoid eval.',
    file: 'a.ts',
    line: 1,
    column: 1,
    snippet: 'eval(x);',
    ...partial,
  };
}

function response(findings: Finding[]): AnalyzeResponse {
  const counts = { error: 0, warning: 0, info: 0 };
  for (const f of findings) counts[f.severity] += 1;
  return {
    result: { findings, filesAnalyzed: 1, counts },
    sources: {},
    rules: [],
  };
}

describe('Results', () => {
  it('shows the severity summary', () => {
    render(
      <Results data={response([finding({}), finding({ severity: 'warning', ruleId: 'x' })])} />,
    );
    const summary = screen.getByText('Errors').parentElement;
    expect(summary).toHaveTextContent('1');
  });

  it('renders a clean state with no findings', () => {
    render(<Results data={response([])} />);
    expect(screen.getByText(/No issues found/)).toBeInTheDocument();
  });

  it('filters out a severity when its toggle is disabled', async () => {
    const user = userEvent.setup();
    render(
      <Results
        data={response([
          finding({ message: 'Error finding' }),
          finding({ severity: 'info', ruleId: 'no-console-log', message: 'Info finding' }),
        ])}
      />,
    );
    expect(screen.getByText('Error finding')).toBeInTheDocument();

    const group = screen.getByRole('group', { name: 'Filter by severity' });
    const errorToggle = within(group)
      .getAllByRole('button')
      .find((button) => button.textContent?.toLowerCase().includes('error'))!;
    await user.click(errorToggle);

    expect(screen.queryByText('Error finding')).not.toBeInTheDocument();
    expect(screen.getByText('Info finding')).toBeInTheDocument();
  });

  it('filters by rule', async () => {
    const user = userEvent.setup();
    render(
      <Results
        data={response([
          finding({ message: 'Eval finding' }),
          finding({
            severity: 'warning',
            ruleId: 'no-loose-equality',
            message: 'Equality finding',
          }),
        ])}
      />,
    );
    await user.selectOptions(screen.getByLabelText('Rule'), 'no-loose-equality');
    expect(screen.queryByText('Eval finding')).not.toBeInTheDocument();
    expect(screen.getByText('Equality finding')).toBeInTheDocument();
  });
});

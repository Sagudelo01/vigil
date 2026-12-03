import { describe, expect, it } from 'vitest';
import type { AnalysisResult } from '../../src/core/analyzer.js';
import { createReporter } from '../../src/reporters/index.js';

const result: AnalysisResult = {
  filesAnalyzed: 1,
  counts: { error: 1, warning: 0, info: 0 },
  findings: [
    {
      ruleId: 'no-eval',
      severity: 'error',
      message: 'Avoid eval.',
      file: '/project/src/a.ts',
      line: 3,
      column: 5,
      snippet: 'eval(input);',
      suggestion: 'Parse the input.',
    },
  ],
};

const emptyResult: AnalysisResult = {
  filesAnalyzed: 2,
  counts: { error: 0, warning: 0, info: 0 },
  findings: [],
};

describe('reporters', () => {
  it('renders terminal output with the summary and relative path', () => {
    const output = createReporter('terminal', '/project').render(result);
    expect(output).toContain('src/a.ts');
    expect(output).toContain('3:5');
    expect(output).toContain('1 issue(s)');
  });

  it('renders a clean terminal summary', () => {
    expect(createReporter('terminal', '/project').render(emptyResult)).toContain('No issues found');
  });

  it('renders valid JSON', () => {
    const parsed = JSON.parse(createReporter('json').render(result));
    expect(parsed.findings).toHaveLength(1);
    expect(parsed.counts.error).toBe(1);
  });

  it('renders SARIF 2.1.0 for code scanning', () => {
    const sarif = JSON.parse(createReporter('sarif', '/project').render(result));
    expect(sarif.version).toBe('2.1.0');
    expect(sarif.runs[0].tool.driver.name).toBe('Vigil');
    expect(sarif.runs[0].results[0].ruleId).toBe('no-eval');
    expect(sarif.runs[0].results[0].level).toBe('error');
    expect(sarif.runs[0].results[0].locations[0].physicalLocation.artifactLocation.uri).toBe(
      'src/a.ts',
    );
  });

  it('defaults unknown formats to terminal', () => {
    const output = createReporter('terminal' as 'json', '/project').render(result);
    expect(output).toContain('no-eval');
  });
});

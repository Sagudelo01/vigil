import { describe, expect, it } from 'vitest';
import type { Finding } from '@sagudelo01/vigil';
import { translateFinding } from '@/i18n/rules';

const finding: Finding = {
  ruleId: 'no-eval',
  severity: 'error',
  message: 'Avoid eval and new Function: they run arbitrary code and enable injection.',
  file: 'a.ts',
  line: 1,
  column: 1,
  snippet: 'eval(x);',
  suggestion: 'Parse the input or use a safe, explicit alternative.',
};

describe('translateFinding', () => {
  it('keeps the core message in English', () => {
    expect(translateFinding(finding, 'en').message).toBe(finding.message);
  });

  it('returns the Spanish translation for a known rule', () => {
    const translated = translateFinding(finding, 'es');
    expect(translated.message).toContain('eval');
    expect(translated.message).not.toBe(finding.message);
    expect(translated.suggestion).toBeDefined();
  });

  it('falls back to the core message for an unknown rule id', () => {
    const unknown: Finding = { ...finding, ruleId: 'made-up-rule' };
    expect(translateFinding(unknown, 'es').message).toBe(finding.message);
  });

  it('omits suggestion when the finding has none', () => {
    const noSuggestion: Finding = {
      ...finding,
      ruleId: 'made-up-rule',
      suggestion: undefined,
    } as Finding;
    expect('suggestion' in translateFinding(noSuggestion, 'en')).toBe(false);
  });
});

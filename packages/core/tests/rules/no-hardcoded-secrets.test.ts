import { describe, expect, it } from 'vitest';
import { noHardcodedSecrets } from '../../src/rules/no-hardcoded-secrets.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-hardcoded-secrets', () => {
  it('flags secret-named assignments and known token shapes', () => {
    const findings = runRuleOnFixture(noHardcodedSecrets, 'no-hardcoded-secrets/bad.ts');
    expect(findings).toHaveLength(3);
    expect(findings.every((f) => f.ruleId === 'no-hardcoded-secrets')).toBe(true);
    expect(findings.every((f) => f.severity === 'error')).toBe(true);
  });

  it('ignores env lookups and non-secret strings', () => {
    expect(runRuleOnFixture(noHardcodedSecrets, 'no-hardcoded-secrets/good.ts')).toHaveLength(0);
  });

  it('does not double-report a token stored in a secret-named field', () => {
    const findings = runRule(noHardcodedSecrets, "const apiKey = 'AKIAIOSFODNN7EXAMPLE';");
    expect(findings).toHaveLength(1);
  });

  it('ignores empty strings', () => {
    expect(runRule(noHardcodedSecrets, "const password = '';")).toHaveLength(0);
  });
});

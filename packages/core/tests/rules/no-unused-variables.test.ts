import { describe, expect, it } from 'vitest';
import { noUnusedVariables } from '../../src/rules/no-unused-variables.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-unused-variables', () => {
  it('flags a declared variable that is never read', () => {
    const findings = runRuleOnFixture(noUnusedVariables, 'no-unused-variables/bad.ts');
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toContain('unusedTax');
  });

  it('allows variables that are used', () => {
    expect(runRuleOnFixture(noUnusedVariables, 'no-unused-variables/good.ts')).toHaveLength(0);
  });

  it('ignores underscore-prefixed names', () => {
    expect(runRule(noUnusedVariables, 'const _ignored = 1;')).toHaveLength(0);
  });

  it('ignores exported variables', () => {
    expect(runRule(noUnusedVariables, 'export const shared = 1;')).toHaveLength(0);
  });
});

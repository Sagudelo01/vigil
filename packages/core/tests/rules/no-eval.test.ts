import { describe, expect, it } from 'vitest';
import { noEval } from '../../src/rules/no-eval.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-eval', () => {
  it('flags eval and the Function constructor', () => {
    const findings = runRuleOnFixture(noEval, 'no-eval/bad.ts');
    expect(findings).toHaveLength(2);
    expect(findings.every((f) => f.suggestion)).toBeTruthy();
  });

  it('allows safe alternatives', () => {
    expect(runRuleOnFixture(noEval, 'no-eval/good.ts')).toHaveLength(0);
  });

  it('flags Function called without new', () => {
    expect(runRule(noEval, "const f = Function('return 1');")).toHaveLength(1);
  });
});

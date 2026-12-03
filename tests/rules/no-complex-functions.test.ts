import { describe, expect, it } from 'vitest';
import { noComplexFunctions, MAX_LINES } from '../../src/rules/no-complex-functions.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-complex-functions', () => {
  it('flags a function with high cyclomatic complexity', () => {
    const findings = runRuleOnFixture(noComplexFunctions, 'no-complex-functions/bad.ts');
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toContain('cyclomatic complexity');
  });

  it('allows a small, simple function', () => {
    expect(runRuleOnFixture(noComplexFunctions, 'no-complex-functions/good.ts')).toHaveLength(0);
  });

  it('flags a function that exceeds the line limit', () => {
    const body = Array.from({ length: MAX_LINES + 5 }, (_, i) => `  const v${i} = ${i};`).join(
      '\n',
    );
    const findings = runRule(noComplexFunctions, `function big() {\n${body}\n  return 0;\n}`);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.message).toContain('lines');
  });

  it('counts nested functions independently', () => {
    const code = 'function outer() { return () => 1; }';
    expect(runRule(noComplexFunctions, code)).toHaveLength(0);
  });
});

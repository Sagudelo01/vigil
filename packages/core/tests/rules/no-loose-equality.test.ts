import { describe, expect, it } from 'vitest';
import { noLooseEquality } from '../../src/rules/no-loose-equality.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-loose-equality', () => {
  it('flags == and !=', () => {
    expect(runRuleOnFixture(noLooseEquality, 'no-loose-equality/bad.ts')).toHaveLength(2);
  });

  it('allows strict equality', () => {
    expect(runRuleOnFixture(noLooseEquality, 'no-loose-equality/good.ts')).toHaveLength(0);
  });

  it('points at the operator position', () => {
    const [finding] = runRule(noLooseEquality, 'const x = a == b;');
    expect(finding?.column).toBe(13);
  });
});

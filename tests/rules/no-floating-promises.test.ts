import { describe, expect, it } from 'vitest';
import { noFloatingPromises } from '../../src/rules/no-floating-promises.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-floating-promises', () => {
  it('flags a then chain without catch used as a statement', () => {
    expect(runRuleOnFixture(noFloatingPromises, 'no-floating-promises/bad.ts')).toHaveLength(1);
  });

  it('allows awaited calls and then/catch chains', () => {
    expect(runRuleOnFixture(noFloatingPromises, 'no-floating-promises/good.ts')).toHaveLength(0);
  });

  it('ignores a then chain that is returned', () => {
    expect(runRule(noFloatingPromises, 'const f = () => save().then(() => 1);')).toHaveLength(0);
  });
});

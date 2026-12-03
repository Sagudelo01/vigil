import { describe, expect, it } from 'vitest';
import { noEmptyCatch } from '../../src/rules/no-empty-catch.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-empty-catch', () => {
  it('flags a catch with an empty body', () => {
    expect(runRuleOnFixture(noEmptyCatch, 'no-empty-catch/bad.ts')).toHaveLength(1);
  });

  it('allows a catch that handles the error', () => {
    expect(runRuleOnFixture(noEmptyCatch, 'no-empty-catch/good.ts')).toHaveLength(0);
  });

  it('allows an empty catch documented with a comment', () => {
    const code = 'try { work(); } catch { /* intentionally ignored */ }';
    expect(runRule(noEmptyCatch, code)).toHaveLength(0);
  });
});

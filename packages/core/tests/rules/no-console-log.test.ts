import { describe, expect, it } from 'vitest';
import { noConsoleLog } from '../../src/rules/no-console-log.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-console-log', () => {
  it('flags console.log and console.debug', () => {
    expect(runRuleOnFixture(noConsoleLog, 'no-console-log/bad.ts')).toHaveLength(2);
  });

  it('allows a dedicated logger', () => {
    expect(runRuleOnFixture(noConsoleLog, 'no-console-log/good.ts')).toHaveLength(0);
  });

  it('does not flag console.error or console.warn', () => {
    expect(runRule(noConsoleLog, "console.error('x'); console.warn('y');")).toHaveLength(0);
  });
});

import { describe, expect, it } from 'vitest';
import { noSqlConcatenation } from '../../src/rules/no-sql-concatenation.js';
import { runRule, runRuleOnFixture } from '../helpers.js';

describe('no-sql-concatenation', () => {
  it('flags concatenated and interpolated queries', () => {
    expect(runRuleOnFixture(noSqlConcatenation, 'no-sql-concatenation/bad.ts')).toHaveLength(2);
  });

  it('allows parameterized queries and non-SQL concatenation', () => {
    expect(runRuleOnFixture(noSqlConcatenation, 'no-sql-concatenation/good.ts')).toHaveLength(0);
  });

  it('reports a chained concatenation only once', () => {
    const findings = runRule(noSqlConcatenation, "const q = 'SELECT * FROM t WHERE a = ' + a + b;");
    expect(findings).toHaveLength(1);
  });

  it('ignores a static template with no interpolation', () => {
    expect(runRule(noSqlConcatenation, 'const q = `SELECT 1`;')).toHaveLength(0);
  });
});

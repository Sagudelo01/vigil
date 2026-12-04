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

  it('ignores a className template that merely contains a keyword', () => {
    const findings = runRuleOnFixture(
      noSqlConcatenation,
      'no-sql-concatenation/good-classname.tsx',
    );
    expect(findings).toHaveLength(0);
  });

  it('ignores keyword-like class names outside JSX', () => {
    const code = 'const cls = `flex ${x} select-none from-blue-500`;';
    expect(runRule(noSqlConcatenation, code)).toHaveLength(0);
  });

  it('requires a real statement structure, not a lone keyword', () => {
    expect(runRule(noSqlConcatenation, "const c = 'select ' + x;")).toHaveLength(0);
    expect(
      runRule(noSqlConcatenation, "const q = 'SELECT name FROM t WHERE id=' + x;"),
    ).toHaveLength(1);
  });

  it('still flags insert, update and delete statements', () => {
    expect(
      runRule(noSqlConcatenation, "const q = 'INSERT INTO t VALUES (' + v + ')';"),
    ).toHaveLength(1);
    expect(runRule(noSqlConcatenation, "const q = 'UPDATE t SET x = ' + v;")).toHaveLength(1);
    expect(runRule(noSqlConcatenation, "const q = 'DELETE FROM t WHERE id = ' + v;")).toHaveLength(
      1,
    );
  });
});

import { describe, expect, it } from 'vitest';
import type { Rule } from '../../src/core/types.js';
import { analyzeSource } from '../../src/core/engine.js';
import { parse, walk } from '../../src/parser/parser.js';
import ts from 'typescript';

const debuggerRule: Rule = {
  id: 'test-debugger',
  severity: 'warning',
  description: 'test rule',
  message: 'debugger found',
  check(context) {
    walk(context.sourceFile, (node) => {
      if (node.kind === ts.SyntaxKind.DebuggerStatement) {
        context.report(node, { suggestion: 'remove it' });
      }
    });
  },
};

function analyze(code: string, config = {}) {
  return analyzeSource(parse('x.ts', code), [debuggerRule], config);
}

describe('engine', () => {
  it('records position, snippet and suggestion', () => {
    const [finding] = analyze('function f() {\n  debugger;\n}');
    expect(finding).toMatchObject({
      ruleId: 'test-debugger',
      severity: 'warning',
      line: 2,
      column: 3,
      snippet: 'debugger;',
      suggestion: 'remove it',
    });
  });

  it('applies a severity override from config', () => {
    const [finding] = analyze('debugger;', { rules: { 'test-debugger': { severity: 'error' } } });
    expect(finding?.severity).toBe('error');
  });

  it('skips a disabled rule', () => {
    expect(analyze('debugger;', { rules: { 'test-debugger': { enabled: false } } })).toHaveLength(
      0,
    );
  });

  it('sorts findings by position', () => {
    const findings = analyze('debugger;\ndebugger;');
    expect(findings.map((f) => f.line)).toEqual([1, 2]);
  });

  it('omits suggestion when none is given', () => {
    const rule: Rule = { ...debuggerRule, check: (c) => c.report(c.sourceFile) };
    const [finding] = analyzeSource(parse('x.ts', 'debugger;'), [rule]);
    expect(finding && 'suggestion' in finding).toBe(false);
  });
});

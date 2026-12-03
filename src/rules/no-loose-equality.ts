import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

export const noLooseEquality: Rule = {
  id: 'no-loose-equality',
  severity: 'warning',
  description: 'Flags == and != comparisons, which coerce operands.',
  message: 'Use === or !== to avoid type coercion.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (!ts.isBinaryExpression(node)) return;
      const kind = node.operatorToken.kind;
      if (kind === ts.SyntaxKind.EqualsEqualsToken) {
        context.report(node.operatorToken, { suggestion: 'Replace == with ===.' });
      } else if (kind === ts.SyntaxKind.ExclamationEqualsToken) {
        context.report(node.operatorToken, {
          message: 'Use !== to avoid type coercion.',
          suggestion: 'Replace != with !==.',
        });
      }
    });
  },
};

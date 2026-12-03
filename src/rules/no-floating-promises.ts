import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';
import { chainMethodNames } from './ast-utils.js';

/**
 * A promise chain used as a statement, so its result is neither awaited
 * nor returned nor assigned. When the chain also lacks a `.catch`, a
 * rejection goes unhandled.
 */
function isFloatingThen(statement: ts.ExpressionStatement): boolean {
  const expression = statement.expression;
  if (!ts.isCallExpression(expression)) return false;
  const methods = chainMethodNames(expression);
  return methods.includes('then') && !methods.includes('catch');
}

export const noFloatingPromises: Rule = {
  id: 'no-floating-promises',
  severity: 'warning',
  description: 'Flags promise chains that are neither awaited nor given a catch handler.',
  message: 'Floating promise: await it or add a .catch so rejections are handled.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (ts.isExpressionStatement(node) && isFloatingThen(node)) {
        context.report(node);
      }
    });
  },
};

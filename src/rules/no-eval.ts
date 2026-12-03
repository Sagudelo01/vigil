import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';
import { isCallTo } from './ast-utils.js';

export const noEval: Rule = {
  id: 'no-eval',
  severity: 'error',
  description: 'Flags eval and the Function constructor, which execute arbitrary strings as code.',
  message: 'Avoid eval and new Function: they run arbitrary code and enable injection.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (isCallTo(node, 'eval')) {
        context.report(node, {
          suggestion: 'Parse the input or use a safe, explicit alternative.',
        });
        return;
      }
      if (
        (ts.isNewExpression(node) || ts.isCallExpression(node)) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'Function'
      ) {
        context.report(node, {
          message: 'Avoid the Function constructor: it runs arbitrary code like eval.',
          suggestion: 'Define the function directly instead of building it from a string.',
        });
      }
    });
  },
};

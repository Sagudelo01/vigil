import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';
import { propertyAccessName } from './ast-utils.js';

const FLAGGED_METHODS = new Set(['console.log', 'console.debug']);

export const noConsoleLog: Rule = {
  id: 'no-console-log',
  severity: 'info',
  description: 'Flags leftover console.log and console.debug calls.',
  message: 'Leftover console call. Remove it or use a configurable logger.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (!ts.isCallExpression(node)) return;
      if (!ts.isPropertyAccessExpression(node.expression)) return;
      if (FLAGGED_METHODS.has(propertyAccessName(node.expression))) {
        context.report(node);
      }
    });
  },
};

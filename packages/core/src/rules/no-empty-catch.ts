import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

/** An empty catch block with no statements and no explanatory comment. */
function isSilentCatch(clause: ts.CatchClause, sourceFile: ts.SourceFile): boolean {
  if (clause.block.statements.length > 0) return false;
  const inner = clause.block.getText(sourceFile).slice(1, -1);
  return inner.trim().length === 0;
}

export const noEmptyCatch: Rule = {
  id: 'no-empty-catch',
  severity: 'warning',
  description: 'Flags catch blocks that swallow errors without handling or logging them.',
  message: 'Empty catch block swallows the error. Handle it, rethrow, or log why it is ignored.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (ts.isCatchClause(node) && isSilentCatch(node, context.sourceFile)) {
        context.report(node);
      }
    });
  },
};

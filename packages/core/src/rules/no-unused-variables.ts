import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

function countIdentifiers(sourceFile: ts.SourceFile): Map<string, number> {
  const counts = new Map<string, number>();
  walk(sourceFile, (node) => {
    if (ts.isIdentifier(node)) {
      counts.set(node.text, (counts.get(node.text) ?? 0) + 1);
    }
  });
  return counts;
}

function isExported(declaration: ts.VariableDeclaration): boolean {
  const statement = declaration.parent.parent;
  return (
    ts.isVariableStatement(statement) &&
    (statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false)
  );
}

/**
 * Reports local variables that are never read. Detection is name-based
 * and intentionally conservative: a name reused anywhere else in the
 * file counts as used, so the rule favors silence over false positives.
 */
export const noUnusedVariables: Rule = {
  id: 'no-unused-variables',
  severity: 'info',
  description: 'Flags local variable declarations that are never referenced.',
  message: 'Unused variable. Remove it or prefix it with an underscore if intentional.',
  check(context: RuleContext): void {
    const counts = countIdentifiers(context.sourceFile);

    walk(context.sourceFile, (node) => {
      if (!ts.isVariableDeclaration(node)) return;
      if (!ts.isIdentifier(node.name)) return;

      const name = node.name.text;
      if (name.startsWith('_')) return;
      if (isExported(node)) return;
      if ((counts.get(name) ?? 0) > 1) return;

      context.report(node.name, {
        message: `Unused variable "${name}". Remove it or prefix it with an underscore.`,
      });
    });
  },
};

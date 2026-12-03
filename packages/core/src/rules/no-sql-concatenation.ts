import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

const SQL_KEYWORD = /\b(select|insert\s+into|update|delete\s+from|where|values|drop\s+table)\b/i;

function looksLikeSql(text: string): boolean {
  return SQL_KEYWORD.test(text);
}

/** A `+` chain that mixes a SQL string literal with a dynamic value. */
function isConcatWithSql(node: ts.BinaryExpression): boolean {
  if (node.operatorToken.kind !== ts.SyntaxKind.PlusToken) return false;
  let hasSqlLiteral = false;
  let hasDynamic = false;
  const visit = (expr: ts.Expression): void => {
    if (ts.isBinaryExpression(expr) && expr.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      visit(expr.left);
      visit(expr.right);
    } else if (ts.isStringLiteral(expr)) {
      if (looksLikeSql(expr.text)) hasSqlLiteral = true;
    } else {
      hasDynamic = true;
    }
  };
  visit(node);
  return hasSqlLiteral && hasDynamic;
}

/** A template literal with `${...}` holes whose text looks like SQL. */
function isSqlTemplate(node: ts.TemplateExpression): boolean {
  const text = node.head.text + node.templateSpans.map((span) => span.literal.text).join(' ');
  return node.templateSpans.length > 0 && looksLikeSql(text);
}

export const noSqlConcatenation: Rule = {
  id: 'no-sql-concatenation',
  severity: 'error',
  description: 'Flags SQL queries built by string concatenation or interpolation.',
  message: 'SQL built from untrusted input. Use parameterized queries or prepared statements.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (ts.isBinaryExpression(node) && isConcatWithSql(node)) {
        // Report only the outermost `+` of a concatenation chain.
        const parent = node.parent;
        const isInnerConcat =
          ts.isBinaryExpression(parent) && parent.operatorToken.kind === ts.SyntaxKind.PlusToken;
        if (!isInnerConcat) context.report(node);
      } else if (ts.isTemplateExpression(node) && isSqlTemplate(node)) {
        context.report(node);
      }
    });
  },
};

import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

/**
 * Matches text that begins with a real SQL statement: a command followed
 * by its defining clause. Requiring the structure keeps class names and
 * other prose that merely contain a keyword (for example "select-none")
 * from being treated as SQL.
 */
const SQL_STATEMENT =
  /^\s*(select\b[\s\S]*\bfrom\b|insert\s+into\b|update\b[\s\S]*\bset\b|delete\s+from\b|drop\s+table\b|truncate\s+table\b)/i;

function looksLikeSql(text: string): boolean {
  return SQL_STATEMENT.test(text);
}

/** True when the node sits inside JSX, where strings are markup, not SQL. */
function hasJsxAncestor(node: ts.Node): boolean {
  for (let current = node.parent; current; current = current.parent) {
    switch (current.kind) {
      case ts.SyntaxKind.JsxAttribute:
      case ts.SyntaxKind.JsxExpression:
      case ts.SyntaxKind.JsxElement:
      case ts.SyntaxKind.JsxSelfClosingElement:
      case ts.SyntaxKind.JsxFragment:
        return true;
    }
  }
  return false;
}

/** Concatenates the string literals of a `+` chain and notes dynamic parts. */
function collectConcat(node: ts.BinaryExpression): { text: string; hasDynamic: boolean } {
  let text = '';
  let hasDynamic = false;
  const visit = (expr: ts.Expression): void => {
    if (ts.isBinaryExpression(expr) && expr.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      visit(expr.left);
      visit(expr.right);
    } else if (ts.isStringLiteral(expr)) {
      text += `${expr.text} `;
    } else {
      hasDynamic = true;
    }
  };
  visit(node);
  return { text, hasDynamic };
}

/** A `+` chain that builds a real SQL statement from a dynamic value. */
function isConcatWithSql(node: ts.BinaryExpression): boolean {
  if (node.operatorToken.kind !== ts.SyntaxKind.PlusToken) return false;
  const { text, hasDynamic } = collectConcat(node);
  return hasDynamic && looksLikeSql(text);
}

/** A template literal with `${...}` holes whose text is a real SQL statement. */
function isSqlTemplate(node: ts.TemplateExpression): boolean {
  if (node.templateSpans.length === 0) return false;
  const text = node.head.text + node.templateSpans.map((span) => span.literal.text).join(' ');
  return looksLikeSql(text);
}

export const noSqlConcatenation: Rule = {
  id: 'no-sql-concatenation',
  severity: 'error',
  description: 'Flags SQL queries built by string concatenation or interpolation.',
  message: 'SQL built from untrusted input. Use parameterized queries or prepared statements.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (hasJsxAncestor(node)) return;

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

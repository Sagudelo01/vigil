import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

const SINK_PROPERTIES = new Set(['innerHTML', 'outerHTML']);

/** `el.innerHTML = value` where value is not a plain string literal. */
function isUnsafeHtmlAssignment(node: ts.BinaryExpression): boolean {
  if (node.operatorToken.kind !== ts.SyntaxKind.EqualsToken) return false;
  if (!ts.isPropertyAccessExpression(node.left)) return false;
  if (!SINK_PROPERTIES.has(node.left.name.text)) return false;
  return !ts.isStringLiteral(node.right);
}

function jsxAttributeName(node: ts.JsxAttribute): string {
  return ts.isIdentifier(node.name) ? node.name.text : node.name.name.text;
}

export const noUnsanitizedHtml: Rule = {
  id: 'no-unsanitized-html',
  severity: 'error',
  description: 'Flags raw HTML sinks such as innerHTML and dangerouslySetInnerHTML.',
  message: 'Unsanitized HTML sink. Sanitize the value or render it as text to avoid XSS.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (ts.isBinaryExpression(node) && isUnsafeHtmlAssignment(node)) {
        context.report(node);
      } else if (ts.isJsxAttribute(node) && jsxAttributeName(node) === 'dangerouslySetInnerHTML') {
        context.report(node, {
          message: 'dangerouslySetInnerHTML renders raw HTML. Sanitize the value first.',
        });
      }
    });
  },
};

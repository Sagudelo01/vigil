import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

const SECRET_NAME =
  /^(?:.*[_-])?(password|passwd|pwd|secret|token|api[_-]?key|apikey|access[_-]?key|private[_-]?key|client[_-]?secret|auth)$/i;

const KNOWN_TOKEN_PATTERNS: RegExp[] = [
  /AKIA[0-9A-Z]{16}/, // AWS access key id
  /gh[pousr]_[A-Za-z0-9]{36,}/, // GitHub tokens
  /sk-[A-Za-z0-9]{20,}/, // OpenAI-style secret keys
  /AIza[0-9A-Za-z_-]{35}/, // Google API key
  /xox[baprs]-[A-Za-z0-9-]{10,}/, // Slack tokens
];

function assignedName(node: ts.Node): string | undefined {
  if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name)) return node.name.text;
  if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name)) return node.name.text;
  if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken) {
    if (ts.isPropertyAccessExpression(node.left)) return node.left.name.text;
    if (ts.isIdentifier(node.left)) return node.left.text;
  }
  return undefined;
}

function stringValueOf(node: ts.Node): ts.StringLiteral | undefined {
  const value = ts.isVariableDeclaration(node)
    ? node.initializer
    : ts.isPropertyAssignment(node)
      ? node.initializer
      : ts.isBinaryExpression(node)
        ? node.right
        : undefined;
  return value && ts.isStringLiteral(value) ? value : undefined;
}

export const noHardcodedSecrets: Rule = {
  id: 'no-hardcoded-secrets',
  severity: 'error',
  description: 'Flags credentials and API keys embedded directly in source code.',
  message: 'Hardcoded secret. Load it from an environment variable or a secrets manager.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (ts.isStringLiteral(node) && KNOWN_TOKEN_PATTERNS.some((p) => p.test(node.text))) {
        context.report(node);
        return;
      }

      const name = assignedName(node);
      const value = stringValueOf(node);
      if (
        name &&
        value &&
        SECRET_NAME.test(name) &&
        value.text.trim().length > 0 &&
        // The literal branch already reports values that match a token shape.
        !KNOWN_TOKEN_PATTERNS.some((p) => p.test(value.text))
      ) {
        context.report(value);
      }
    });
  },
};

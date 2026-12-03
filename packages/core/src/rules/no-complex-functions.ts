import ts from 'typescript';
import type { Rule, RuleContext } from '../core/types.js';
import { walk } from '../parser/parser.js';

export const MAX_COMPLEXITY = 10;
export const MAX_LINES = 50;

type FunctionLike =
  | ts.FunctionDeclaration
  | ts.FunctionExpression
  | ts.ArrowFunction
  | ts.MethodDeclaration
  | ts.ConstructorDeclaration
  | ts.GetAccessorDeclaration
  | ts.SetAccessorDeclaration;

function isFunctionLike(node: ts.Node): node is FunctionLike {
  return (
    ts.isFunctionDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isGetAccessor(node) ||
    ts.isSetAccessor(node)
  );
}

const DECISION_KINDS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.IfStatement,
  ts.SyntaxKind.ForStatement,
  ts.SyntaxKind.ForInStatement,
  ts.SyntaxKind.ForOfStatement,
  ts.SyntaxKind.WhileStatement,
  ts.SyntaxKind.DoStatement,
  ts.SyntaxKind.CaseClause,
  ts.SyntaxKind.CatchClause,
  ts.SyntaxKind.ConditionalExpression,
]);

const LOGICAL_OPERATORS = new Set<ts.SyntaxKind>([
  ts.SyntaxKind.AmpersandAmpersandToken,
  ts.SyntaxKind.BarBarToken,
  ts.SyntaxKind.QuestionQuestionToken,
]);

function addsComplexity(node: ts.Node): boolean {
  if (DECISION_KINDS.has(node.kind)) return true;
  return ts.isBinaryExpression(node) && LOGICAL_OPERATORS.has(node.operatorToken.kind);
}

/** Counts decision points in a function without descending into nested functions. */
function complexityOf(fn: FunctionLike): number {
  let complexity = 1;
  const visit = (node: ts.Node): void => {
    if (node !== fn && isFunctionLike(node)) return;
    if (addsComplexity(node)) complexity += 1;
    node.forEachChild(visit);
  };
  fn.forEachChild(visit);
  return complexity;
}

function lineSpan(fn: FunctionLike, sourceFile: ts.SourceFile): number {
  const start = sourceFile.getLineAndCharacterOfPosition(fn.getStart(sourceFile)).line;
  const end = sourceFile.getLineAndCharacterOfPosition(fn.getEnd()).line;
  return end - start + 1;
}

function reportTarget(fn: FunctionLike): ts.Node {
  return 'name' in fn && fn.name ? fn.name : fn;
}

export const noComplexFunctions: Rule = {
  id: 'no-complex-functions',
  severity: 'warning',
  description: 'Flags functions that are too long or have high cyclomatic complexity.',
  message: 'Function is too complex. Split it into smaller, focused functions.',
  check(context: RuleContext): void {
    walk(context.sourceFile, (node) => {
      if (!isFunctionLike(node)) return;

      const complexity = complexityOf(node);
      const lines = lineSpan(node, context.sourceFile);
      if (complexity <= MAX_COMPLEXITY && lines <= MAX_LINES) return;

      const reasons: string[] = [];
      if (complexity > MAX_COMPLEXITY) {
        reasons.push(`cyclomatic complexity ${complexity} (max ${MAX_COMPLEXITY})`);
      }
      if (lines > MAX_LINES) {
        reasons.push(`${lines} lines (max ${MAX_LINES})`);
      }

      context.report(reportTarget(node), {
        message: `Function is too complex: ${reasons.join(', ')}. Split it into smaller functions.`,
      });
    });
  },
};

import ts from 'typescript';

/** Resolves the dotted name of a property access, e.g. `console.log`. */
export function propertyAccessName(node: ts.PropertyAccessExpression): string {
  const left = ts.isPropertyAccessExpression(node.expression)
    ? propertyAccessName(node.expression)
    : ts.isIdentifier(node.expression)
      ? node.expression.text
      : node.expression.kind === ts.SyntaxKind.ThisKeyword
        ? 'this'
        : '';
  return left ? `${left}.${node.name.text}` : node.name.text;
}

/** True when the call is `callee(...)`, e.g. `eval(...)`. */
export function isCallTo(node: ts.Node, callee: string): node is ts.CallExpression {
  return (
    ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === callee
  );
}

/** Walks a `.then().catch()` style chain and lists the method names in it. */
export function chainMethodNames(node: ts.Expression): string[] {
  const names: string[] = [];
  let current: ts.Expression = node;
  while (ts.isCallExpression(current) && ts.isPropertyAccessExpression(current.expression)) {
    names.push(current.expression.name.text);
    current = current.expression.expression;
  }
  return names;
}

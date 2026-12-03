import ts from 'typescript';

export interface ParsedSource {
  filePath: string;
  sourceFile: ts.SourceFile;
}

const SCRIPT_KIND_BY_EXT: Record<string, ts.ScriptKind> = {
  '.ts': ts.ScriptKind.TS,
  '.tsx': ts.ScriptKind.TSX,
  '.mts': ts.ScriptKind.TS,
  '.cts': ts.ScriptKind.TS,
  '.js': ts.ScriptKind.JS,
  '.jsx': ts.ScriptKind.JSX,
  '.mjs': ts.ScriptKind.JS,
  '.cjs': ts.ScriptKind.JS,
};

function scriptKindFor(filePath: string): ts.ScriptKind {
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  return SCRIPT_KIND_BY_EXT[ext] ?? ts.ScriptKind.TS;
}

/**
 * Builds a TypeScript AST from source text. Parsing is syntactic only:
 * no type checker and no program, so a single file is analyzed in
 * isolation and without resolving imports.
 */
export function parse(filePath: string, source: string): ParsedSource {
  const sourceFile = ts.createSourceFile(
    filePath,
    source,
    ts.ScriptTarget.Latest,
    /* setParentNodes */ true,
    scriptKindFor(filePath),
  );
  return { filePath, sourceFile };
}

/** Depth-first walk of every node in the tree, root included. */
export function walk(node: ts.Node, visit: (node: ts.Node) => void): void {
  visit(node);
  node.forEachChild((child) => walk(child, visit));
}

import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import { parse, walk } from '../../src/parser/parser.js';

describe('parser', () => {
  it('parses TypeScript into a source file', () => {
    const { sourceFile, filePath } = parse('a.ts', 'const x: number = 1;');
    expect(filePath).toBe('a.ts');
    expect(sourceFile.statements).toHaveLength(1);
  });

  it('parses JSX from a .tsx file', () => {
    const { sourceFile } = parse('a.tsx', 'const el = <div />;');
    let sawJsx = false;
    walk(sourceFile, (node) => {
      if (node.kind === ts.SyntaxKind.JsxSelfClosingElement) sawJsx = true;
    });
    expect(sawJsx).toBe(true);
  });

  it('defaults an unknown extension to TypeScript', () => {
    expect(() => parse('a.unknown', 'const x = 1;')).not.toThrow();
  });

  it('visits every node including the root', () => {
    const { sourceFile } = parse('a.ts', 'const x = 1;');
    let count = 0;
    walk(sourceFile, () => {
      count += 1;
    });
    expect(count).toBeGreaterThan(3);
  });
});

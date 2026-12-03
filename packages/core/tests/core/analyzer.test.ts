import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { analyze, analyzeContent, hasFailures } from '../../src/core/analyzer.js';

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vigil-analyze-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function write(name: string, content: string): string {
  const path = join(dir, name);
  writeFileSync(path, content);
  return path;
}

describe('analyze', () => {
  it('aggregates findings and counts across a directory', () => {
    write('a.ts', "const password = 'leak-me-now';\nif (a == b) {}");
    const result = analyze(dir);
    expect(result.filesAnalyzed).toBe(1);
    expect(result.counts.error).toBeGreaterThanOrEqual(1);
    expect(result.counts.warning).toBeGreaterThanOrEqual(1);
  });

  it('respects disabled rules from config', () => {
    const file = write('a.ts', "console.log('x');");
    const result = analyze(file, { config: { rules: { 'no-console-log': { enabled: false } } } });
    expect(result.findings).toHaveLength(0);
  });

  it('reports no failures below the threshold', () => {
    const file = write('a.ts', "console.log('x');");
    const result = analyze(file);
    expect(hasFailures(result, 'error')).toBe(false);
    expect(hasFailures(result, 'info')).toBe(true);
  });
});

describe('analyzeContent', () => {
  it('analyzes in-memory sources without touching disk', () => {
    const result = analyzeContent([
      { path: 'a.ts', content: "const password = 'leak-me-now';" },
      { path: 'b.ts', content: 'if (a == b) {}' },
    ]);
    expect(result.filesAnalyzed).toBe(2);
    expect(result.counts.error).toBe(1);
    expect(result.counts.warning).toBe(1);
  });

  it('uses the file name to select the parser', () => {
    const result = analyzeContent([{ path: 'c.tsx', content: 'const el = <div onClick={f} />;' }]);
    expect(result.filesAnalyzed).toBe(1);
  });

  it('honors rule configuration', () => {
    const result = analyzeContent([{ path: 'a.ts', content: "console.log('x');" }], {
      config: { rules: { 'no-console-log': { enabled: false } } },
    });
    expect(result.findings).toHaveLength(0);
  });
});

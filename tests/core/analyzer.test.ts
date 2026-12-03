import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { analyze, hasFailures } from '../../src/core/analyzer.js';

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

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { collectFiles } from '../../src/core/files.js';

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vigil-files-'));
  mkdirSync(join(dir, 'src'));
  mkdirSync(join(dir, 'node_modules'));
  writeFileSync(join(dir, 'src', 'a.ts'), 'const a = 1;');
  writeFileSync(join(dir, 'src', 'b.jsx'), 'const b = 1;');
  writeFileSync(join(dir, 'src', 'notes.md'), '# skip me');
  writeFileSync(join(dir, 'node_modules', 'dep.ts'), 'const c = 1;');
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('collectFiles', () => {
  it('collects supported files recursively', () => {
    const files = collectFiles(dir, ['node_modules']);
    expect(files).toHaveLength(2);
    expect(files.some((f) => f.endsWith('a.ts'))).toBe(true);
    expect(files.some((f) => f.endsWith('b.jsx'))).toBe(true);
  });

  it('skips ignored directories', () => {
    const files = collectFiles(dir, ['node_modules']);
    expect(files.some((f) => f.includes('node_modules'))).toBe(false);
  });

  it('returns a single file when given a file path', () => {
    expect(collectFiles(join(dir, 'src', 'a.ts'))).toHaveLength(1);
  });

  it('returns nothing for an unsupported file', () => {
    expect(collectFiles(join(dir, 'src', 'notes.md'))).toHaveLength(0);
  });
});

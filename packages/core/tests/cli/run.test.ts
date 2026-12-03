import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { runAnalyze, EXIT_OK, EXIT_FINDINGS, EXIT_ERROR, type CliIo } from '../../src/cli/run.js';

let dir: string;
let out: string[];
let err: string[];
let io: CliIo;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vigil-cli-'));
  out = [];
  err = [];
  io = { cwd: dir, stdout: (t) => out.push(t), stderr: (t) => err.push(t) };
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function write(name: string, content: string): void {
  writeFileSync(join(dir, name), content);
}

describe('runAnalyze', () => {
  it('exits 0 and prints a clean summary when there are no findings', () => {
    write('a.ts', 'export const a = 1;');
    expect(runAnalyze('a.ts', { format: 'terminal' }, io)).toBe(EXIT_OK);
    expect(out.join('\n')).toContain('No issues found');
  });

  it('exits 1 when findings reach the fail threshold', () => {
    write('a.ts', "const password = 'super-secret-value';");
    expect(runAnalyze('a.ts', { format: 'terminal' }, io)).toBe(EXIT_FINDINGS);
  });

  it('exits 0 for info findings under the default error threshold', () => {
    write('a.ts', "console.log('x');");
    expect(runAnalyze('a.ts', { format: 'terminal' }, io)).toBe(EXIT_OK);
  });

  it('honors a lowered fail-on threshold', () => {
    write('a.ts', "console.log('x');");
    expect(runAnalyze('a.ts', { format: 'terminal', failOn: 'info' }, io)).toBe(EXIT_FINDINGS);
  });

  it('rejects an unknown format', () => {
    expect(runAnalyze('a.ts', { format: 'xml' as 'json' }, io)).toBe(EXIT_ERROR);
    expect(err.join('')).toContain('Unknown format');
  });

  it('rejects an unknown severity', () => {
    write('a.ts', 'const a = 1;');
    expect(runAnalyze('a.ts', { format: 'terminal', failOn: 'fatal' as 'error' }, io)).toBe(
      EXIT_ERROR,
    );
  });

  it('errors when the path does not exist', () => {
    expect(runAnalyze('missing.ts', { format: 'terminal' }, io)).toBe(EXIT_ERROR);
    expect(err.join('')).toContain('Path not found');
  });

  it('reports an invalid config file', () => {
    write('a.ts', 'const a = 1;');
    write('bad.json', '{ invalid');
    expect(runAnalyze('a.ts', { format: 'terminal', config: 'bad.json' }, io)).toBe(EXIT_ERROR);
  });

  it('loads a custom config file', () => {
    write('a.ts', "console.log('x');");
    write('vigil.custom.json', JSON.stringify({ rules: { 'no-console-log': { enabled: false } } }));
    expect(runAnalyze('a.ts', { format: 'json', config: 'vigil.custom.json' }, io)).toBe(EXIT_OK);
    expect(JSON.parse(out.join('\n')).findings).toHaveLength(0);
  });
});

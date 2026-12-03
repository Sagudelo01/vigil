import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import {
  loadConfig,
  loadConfigFile,
  resolveIgnore,
  ConfigError,
  CONFIG_FILENAME,
  DEFAULT_IGNORE,
} from '../../src/core/config.js';

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'vigil-config-'));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

function write(name: string, content: string): string {
  const path = join(dir, name);
  writeFileSync(path, content);
  return path;
}

describe('config', () => {
  it('returns an empty config when no file exists', () => {
    expect(loadConfig(dir)).toEqual({});
  });

  it('reads a valid config file from a directory', () => {
    write(CONFIG_FILENAME, JSON.stringify({ failOn: 'warning', ignore: ['src'] }));
    expect(loadConfig(dir)).toEqual({ failOn: 'warning', ignore: ['src'] });
  });

  it('throws on invalid JSON', () => {
    write(CONFIG_FILENAME, '{ not json');
    expect(() => loadConfig(dir)).toThrow(ConfigError);
  });

  it('rejects an unknown failOn value', () => {
    const path = write('custom.json', JSON.stringify({ failOn: 'fatal' }));
    expect(() => loadConfigFile(path)).toThrow(/failOn/);
  });

  it('rejects a non-array ignore', () => {
    const path = write('custom.json', JSON.stringify({ ignore: 'src' }));
    expect(() => loadConfigFile(path)).toThrow(/ignore/);
  });

  it('rejects a non-object root', () => {
    const path = write('custom.json', '[]');
    expect(() => loadConfigFile(path)).toThrow(ConfigError);
  });

  it('throws when an explicit file is missing', () => {
    expect(() => loadConfigFile(join(dir, 'missing.json'))).toThrow(/not found/);
  });

  it('merges ignore with the defaults', () => {
    expect(resolveIgnore({ ignore: ['extra'] })).toEqual([...DEFAULT_IGNORE, 'extra']);
  });
});

import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Finding, Rule } from '../src/core/types.js';
import { parse } from '../src/parser/parser.js';
import { analyzeSource } from '../src/core/engine.js';

const FIXTURES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), 'fixtures');

/** Runs a single rule over inline source and returns its findings. */
export function runRule(rule: Rule, code: string, fileName = 'input.ts'): Finding[] {
  return analyzeSource(parse(fileName, code), [rule]);
}

/** Runs a single rule over a fixture file, e.g. `no-eval/bad.ts`. */
export function runRuleOnFixture(rule: Rule, relativePath: string): Finding[] {
  const path = resolve(FIXTURES_DIR, relativePath);
  return analyzeSource(parse(path, readFileSync(path, 'utf8')), [rule]);
}

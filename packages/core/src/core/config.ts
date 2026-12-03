import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Severity, VigilConfig } from './types.js';

export const CONFIG_FILENAME = 'vigil.config.json';

export const DEFAULT_IGNORE = ['node_modules', 'dist', 'build', 'coverage', '.git'];

const SEVERITIES: readonly Severity[] = ['error', 'warning', 'info'];

export class ConfigError extends Error {}

function assertConfigShape(value: unknown): asserts value is VigilConfig {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new ConfigError('Configuration must be a JSON object.');
  }
  const config = value as Record<string, unknown>;
  if (config.failOn !== undefined && !SEVERITIES.includes(config.failOn as Severity)) {
    throw new ConfigError(`"failOn" must be one of: ${SEVERITIES.join(', ')}.`);
  }
  if (config.ignore !== undefined && !Array.isArray(config.ignore)) {
    throw new ConfigError('"ignore" must be an array of strings.');
  }
}

function parseConfig(raw: string, source: string): VigilConfig {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    throw new ConfigError(`Invalid JSON in ${source}: ${(error as Error).message}`);
  }
  assertConfigShape(parsed);
  return parsed;
}

/**
 * Loads configuration from `vigil.config.json` in `cwd`. A missing file
 * is not an error: the caller gets an empty config and built-in defaults.
 */
export function loadConfig(cwd: string = process.cwd()): VigilConfig {
  const path = resolve(cwd, CONFIG_FILENAME);
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch {
    return {};
  }
  return parseConfig(raw, CONFIG_FILENAME);
}

/** Loads configuration from an explicit path. A missing file is an error. */
export function loadConfigFile(path: string): VigilConfig {
  let raw: string;
  try {
    raw = readFileSync(path, 'utf8');
  } catch {
    throw new ConfigError(`Configuration file not found: ${path}`);
  }
  return parseConfig(raw, path);
}

/** Merges the configured ignore list with the built-in defaults. */
export function resolveIgnore(config: VigilConfig): string[] {
  return [...DEFAULT_IGNORE, ...(config.ignore ?? [])];
}

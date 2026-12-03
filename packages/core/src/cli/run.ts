import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Severity, VigilConfig } from '../core/types.js';
import { analyze, hasFailures } from '../core/analyzer.js';
import { loadConfig, loadConfigFile, ConfigError } from '../core/config.js';
import { createReporter } from '../reporters/index.js';
import type { ReportFormat } from '../reporters/types.js';

export interface CliIo {
  cwd: string;
  stdout: (text: string) => void;
  stderr: (text: string) => void;
}

export interface AnalyzeCliOptions {
  format: ReportFormat;
  config?: string;
  failOn?: Severity;
}

export const EXIT_OK = 0;
export const EXIT_FINDINGS = 1;
export const EXIT_ERROR = 2;

const FORMATS: readonly ReportFormat[] = ['terminal', 'json', 'sarif'];
const SEVERITIES: readonly Severity[] = ['error', 'warning', 'info'];

function resolveFailOn(cli: AnalyzeCliOptions, config: VigilConfig): Severity {
  return cli.failOn ?? config.failOn ?? 'error';
}

/**
 * Runs the `analyze` command and returns a process exit code: 0 when the
 * run is clean, 1 when findings reach the fail threshold, 2 on usage or
 * configuration errors. All output goes through `io`, never directly to
 * the console, which keeps the command testable.
 */
export function runAnalyze(target: string, options: AnalyzeCliOptions, io: CliIo): number {
  if (!FORMATS.includes(options.format)) {
    io.stderr(`Unknown format "${options.format}". Use one of: ${FORMATS.join(', ')}.`);
    return EXIT_ERROR;
  }
  if (options.failOn && !SEVERITIES.includes(options.failOn)) {
    io.stderr(`Unknown severity "${options.failOn}". Use one of: ${SEVERITIES.join(', ')}.`);
    return EXIT_ERROR;
  }

  const targetPath = resolve(io.cwd, target);
  if (!existsSync(targetPath)) {
    io.stderr(`Path not found: ${target}`);
    return EXIT_ERROR;
  }

  let config: VigilConfig;
  try {
    config = options.config ? loadConfigFile(resolve(io.cwd, options.config)) : loadConfig(io.cwd);
  } catch (error) {
    if (error instanceof ConfigError) {
      io.stderr(error.message);
      return EXIT_ERROR;
    }
    throw error;
  }

  const result = analyze(targetPath, { config });
  io.stdout(createReporter(options.format, io.cwd).render(result));

  return hasFailures(result, resolveFailOn(options, config)) ? EXIT_FINDINGS : EXIT_OK;
}

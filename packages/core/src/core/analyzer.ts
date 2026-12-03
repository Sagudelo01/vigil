import { readFileSync } from 'node:fs';
import type { Finding, Rule, Severity, VigilConfig } from './types.js';
import { parse } from '../parser/parser.js';
import { analyzeSource } from './engine.js';
import { collectFiles } from './files.js';
import { resolveIgnore } from './config.js';
import { rules as defaultRules } from '../rules/index.js';

export interface AnalyzeOptions {
  config?: VigilConfig;
  rules?: readonly Rule[];
}

/** A single source given by its path and its contents, held in memory. */
export interface SourceInput {
  path: string;
  content: string;
}

export interface AnalysisResult {
  findings: Finding[];
  filesAnalyzed: number;
  counts: Record<Severity, number>;
}

const SEVERITY_ORDER: Record<Severity, number> = { info: 0, warning: 1, error: 2 };

function emptyCounts(): Record<Severity, number> {
  return { error: 0, warning: 0, info: 0 };
}

/**
 * Analyzes in-memory sources and returns every finding plus a summary.
 * This is the single aggregation path: the disk-based `analyze` reads
 * files and delegates here, and other front ends can call it directly.
 */
export function analyzeContent(
  inputs: readonly SourceInput[],
  options: AnalyzeOptions = {},
): AnalysisResult {
  const config = options.config ?? {};
  const rules = options.rules ?? defaultRules;

  const findings: Finding[] = [];
  for (const input of inputs) {
    findings.push(...analyzeSource(parse(input.path, input.content), rules, config));
  }

  const counts = emptyCounts();
  for (const finding of findings) counts[finding.severity] += 1;

  return { findings, filesAnalyzed: inputs.length, counts };
}

/**
 * Analyzes a file or directory and returns every finding plus a summary.
 * Files that cannot be read are skipped rather than aborting the run.
 */
export function analyze(target: string, options: AnalyzeOptions = {}): AnalysisResult {
  const config = options.config ?? {};
  const files = collectFiles(target, resolveIgnore(config));

  const inputs: SourceInput[] = [];
  for (const file of files) {
    try {
      inputs.push({ path: file, content: readFileSync(file, 'utf8') });
    } catch {
      continue;
    }
  }

  return analyzeContent(inputs, options);
}

/** True when any finding meets or exceeds the `failOn` severity. */
export function hasFailures(result: AnalysisResult, failOn: Severity = 'error'): boolean {
  const threshold = SEVERITY_ORDER[failOn];
  return result.findings.some((finding) => SEVERITY_ORDER[finding.severity] >= threshold);
}

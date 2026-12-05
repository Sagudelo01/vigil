import { analyzeContent, rules, type SourceInput } from '@sagudelo01/vigil';
import type { AnalyzeResponse, RuleMeta } from './types';

const RULE_CATALOG: RuleMeta[] = rules.map((rule) => ({
  id: rule.id,
  severity: rule.severity,
  description: rule.description,
}));

/**
 * Runs the core analyzer over in-memory sources and shapes the response.
 * Only the files that produced findings are echoed back, so the viewer
 * has what it needs without returning the whole input.
 */
export function runAnalysis(inputs: readonly SourceInput[]): AnalyzeResponse {
  const result = analyzeContent(inputs);
  const flagged = new Set(result.findings.map((finding) => finding.file));

  const sources: Record<string, string> = {};
  for (const input of inputs) {
    if (flagged.has(input.path)) sources[input.path] = input.content;
  }

  return { result, sources, rules: RULE_CATALOG };
}

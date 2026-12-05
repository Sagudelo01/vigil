import type { AnalysisResult, Severity } from '@sagudelo01/vigil';

export interface RuleMeta {
  id: string;
  severity: Severity;
  description: string;
}

export interface AnalyzeResponse {
  result: AnalysisResult;
  /** Contents of the files that produced findings, keyed by path, for the viewer. */
  sources: Record<string, string>;
  /** Catalog of the built-in rules, for the filter controls. */
  rules: RuleMeta[];
}

export interface ApiError {
  error: string;
  code?: string;
}

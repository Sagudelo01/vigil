import type { AnalysisResult } from '../core/analyzer.js';

export type ReportFormat = 'terminal' | 'json' | 'sarif';

export interface Reporter {
  /** Renders a full analysis result as a string ready to print. */
  render(result: AnalysisResult): string;
}

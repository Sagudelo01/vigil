import type { AnalysisResult } from '../core/analyzer.js';
import type { Reporter } from './types.js';

/**
 * Emits the result as formatted JSON. The shape is stable and intended
 * for consumption by other tools.
 */
export function createJsonReporter(): Reporter {
  return {
    render(result: AnalysisResult): string {
      return JSON.stringify(
        {
          filesAnalyzed: result.filesAnalyzed,
          counts: result.counts,
          findings: result.findings,
        },
        null,
        2,
      );
    },
  };
}

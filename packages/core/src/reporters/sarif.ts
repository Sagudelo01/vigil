import { relative } from 'node:path';
import type { Finding, Rule, Severity } from '../core/types.js';
import type { AnalysisResult } from '../core/analyzer.js';
import { rules as defaultRules } from '../rules/index.js';
import type { Reporter } from './types.js';

const SARIF_LEVEL: Record<Severity, 'error' | 'warning' | 'note'> = {
  error: 'error',
  warning: 'warning',
  info: 'note',
};

const SCHEMA =
  'https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json';

function toUri(file: string, cwd: string): string {
  return (relative(cwd, file) || file).split('\\').join('/');
}

function ruleDescriptors(rules: readonly Rule[]) {
  return rules.map((rule) => ({
    id: rule.id,
    name: rule.id,
    shortDescription: { text: rule.description },
    defaultConfiguration: { level: SARIF_LEVEL[rule.severity] },
  }));
}

function resultFor(finding: Finding, cwd: string) {
  return {
    ruleId: finding.ruleId,
    level: SARIF_LEVEL[finding.severity],
    message: { text: finding.message },
    locations: [
      {
        physicalLocation: {
          artifactLocation: { uri: toUri(finding.file, cwd) },
          region: {
            startLine: finding.line,
            startColumn: finding.column,
            snippet: { text: finding.snippet },
          },
        },
      },
    ],
  };
}

/** Emits SARIF 2.1.0, consumable by GitHub code scanning. */
export function createSarifReporter(
  cwd: string = process.cwd(),
  rules: readonly Rule[] = defaultRules,
): Reporter {
  return {
    render(result: AnalysisResult): string {
      const sarif = {
        $schema: SCHEMA,
        version: '2.1.0',
        runs: [
          {
            tool: {
              driver: {
                name: 'Vigil',
                informationUri: 'https://github.com/Sagudelo01/vigil',
                rules: ruleDescriptors(rules),
              },
            },
            results: result.findings.map((finding) => resultFor(finding, cwd)),
          },
        ],
      };
      return JSON.stringify(sarif, null, 2);
    },
  };
}

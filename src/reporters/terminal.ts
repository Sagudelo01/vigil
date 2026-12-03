import pc from 'picocolors';
import { relative } from 'node:path';
import type { Finding, Severity } from '../core/types.js';
import type { AnalysisResult } from '../core/analyzer.js';
import type { Reporter } from './types.js';

const SEVERITY_LABEL: Record<Severity, (text: string) => string> = {
  error: (t) => pc.red(t),
  warning: (t) => pc.yellow(t),
  info: (t) => pc.blue(t),
};

function groupByFile(findings: readonly Finding[]): Map<string, Finding[]> {
  const groups = new Map<string, Finding[]>();
  for (const finding of findings) {
    const group = groups.get(finding.file) ?? [];
    group.push(finding);
    groups.set(finding.file, group);
  }
  return groups;
}

function renderFinding(finding: Finding): string {
  const location = pc.dim(`${finding.line}:${finding.column}`);
  const label = SEVERITY_LABEL[finding.severity](finding.severity);
  const rule = pc.dim(finding.ruleId);
  const lines = [`  ${location}  ${label}  ${finding.message}  ${rule}`];
  if (finding.snippet) lines.push(`    ${pc.dim(finding.snippet)}`);
  if (finding.suggestion) lines.push(`    ${pc.green('fix')} ${finding.suggestion}`);
  return lines.join('\n');
}

function renderSummary(result: AnalysisResult): string {
  const { error, warning, info } = result.counts;
  const total = error + warning + info;
  if (total === 0) {
    return pc.green(`No issues found in ${result.filesAnalyzed} file(s).`);
  }
  const parts = [
    SEVERITY_LABEL.error(`${error} error(s)`),
    SEVERITY_LABEL.warning(`${warning} warning(s)`),
    SEVERITY_LABEL.info(`${info} info`),
  ];
  return `${pc.bold(`${total} issue(s)`)} in ${result.filesAnalyzed} file(s): ${parts.join(', ')}`;
}

export function createTerminalReporter(cwd: string = process.cwd()): Reporter {
  return {
    render(result: AnalysisResult): string {
      const blocks: string[] = [];
      for (const [file, findings] of groupByFile(result.findings)) {
        blocks.push(pc.underline(relative(cwd, file) || file));
        blocks.push(findings.map(renderFinding).join('\n'));
        blocks.push('');
      }
      blocks.push(renderSummary(result));
      return blocks.join('\n');
    },
  };
}

import type ts from 'typescript';
import type { Finding, ReportOptions, Rule, RuleContext, Severity, VigilConfig } from './types.js';
import type { ParsedSource } from '../parser/parser.js';

function lineSnippet(sourceFile: ts.SourceFile, start: number): string {
  const text = sourceFile.getFullText();
  const lineStart = text.lastIndexOf('\n', start - 1) + 1;
  let lineEnd = text.indexOf('\n', start);
  if (lineEnd === -1) lineEnd = text.length;
  return text.slice(lineStart, lineEnd).trim();
}

function isEnabled(config: VigilConfig, rule: Rule): boolean {
  return config.rules?.[rule.id]?.enabled !== false;
}

function severityFor(config: VigilConfig, rule: Rule): Severity {
  return config.rules?.[rule.id]?.severity ?? rule.severity;
}

/**
 * Runs the enabled rules against one parsed file and returns every
 * finding. Each rule receives its own context, so a rule cannot see or
 * disturb another rule's state.
 */
export function analyzeSource(
  parsed: ParsedSource,
  rules: readonly Rule[],
  config: VigilConfig = {},
): Finding[] {
  const findings: Finding[] = [];

  for (const rule of rules) {
    if (!isEnabled(config, rule)) continue;

    const severity = severityFor(config, rule);
    const context: RuleContext = {
      filePath: parsed.filePath,
      sourceFile: parsed.sourceFile,
      report(node: ts.Node, options: ReportOptions = {}): void {
        const start = node.getStart(parsed.sourceFile);
        const { line, character } = parsed.sourceFile.getLineAndCharacterOfPosition(start);
        findings.push({
          ruleId: rule.id,
          severity,
          message: options.message ?? rule.message,
          file: parsed.filePath,
          line: line + 1,
          column: character + 1,
          snippet: lineSnippet(parsed.sourceFile, start),
          ...(options.suggestion !== undefined ? { suggestion: options.suggestion } : {}),
        });
      },
    };

    rule.check(context);
  }

  findings.sort((a, b) => a.line - b.line || a.column - b.column);
  return findings;
}
